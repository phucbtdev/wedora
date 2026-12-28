import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { publishedContentSchema } from "@/lib/wedding";
import { templates } from "@/templates";
import { readSearch, type Filters, type Status } from "./filters";

// Mọi hàm ở đây bỏ qua Row Level Security: chỉ gọi sau khi đã kiểm tra quyền quản trị.
// Không trả về tên khách, câu trả lời hay số tài khoản, theo mục 6.8 của mô tả sản phẩm.

const PAGE_SIZE = 20;
const WEEK = 7 * 24 * 60 * 60 * 1000;

const rowSchema = z.object({
  id: z.uuid(),
  owner_id: z.uuid(),
  revision: z.int(),
  slug: z.string().nullable(),
  template_id: z.string().nullable(),
  is_visible: z.boolean(),
  updated_at: z.string().nullable(),
  groom: z.string().nullable(),
  bride: z.string().nullable(),
  date: z.string().nullable(),
  rsvps: z.array(z.object({ count: z.int() })),
});
const columns =
  "id, owner_id, revision, slug, template_id, is_visible, updated_at, groom:content->groom->>displayName, bride:content->bride->>displayName, date:content->>date, rsvps(count)";

const fail = (what: string, error: { message: string } | null) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};
const statusOf = (w: { revision: number; is_visible: boolean }): Exclude<Status, "tat-ca"> => (w.revision === 0 ? "chua-xuat-ban" : w.is_visible ? "dang-mo" : "tam-an");
const templateName = (id: string | null) => templates.find((t) => t.id === id)?.name ?? "";

async function ownerEmail(id: string) {
  const { data, error } = await createAdminClient().auth.admin.getUserById(id);
  fail("Đọc tài khoản", error);
  return data.user?.email ?? "";
}

async function toItem(row: unknown) {
  const w = rowSchema.parse(row);
  return {
    id: w.id,
    couple: [w.groom, w.bride].filter(Boolean).join(" & "),
    email: await ownerEmail(w.owner_id),
    slug: w.slug,
    template: templateName(w.template_id),
    status: statusOf(w),
    date: w.date ?? "",
    updatedAt: w.updated_at,
    responses: w.rsvps[0]?.count ?? 0,
  };
}
export type WeddingItem = Awaited<ReturnType<typeof toItem>>;

/** Supabase không cho lọc tài khoản theo email, nên phải đọc lần lượt từng trang. */
async function ownersByEmail(email: string) {
  const ids: string[] = [];
  for (let page = 1; ; page++) {
    const { data, error } = await createAdminClient().auth.admin.listUsers({ page, perPage: 1000 });
    fail("Tìm tài khoản", error);
    ids.push(...data.users.filter((u) => u.email?.toLowerCase().includes(email)).map((u) => u.id));
    if (data.users.length < 1000 || ids.length >= 100) return ids.slice(0, 100);
  }
}

/** Tìm cả đường link cũ, vì link bị báo cáo có thể là link trước khi đổi. */
async function weddingsBySlug(slug: string) {
  const { data, error } = await createAdminClient().from("wedding_slugs").select("wedding_id").ilike("slug", `%${slug}%`).limit(100);
  fail("Tìm đường link", error);
  return z.array(z.object({ wedding_id: z.uuid() })).parse(data).map((s) => s.wedding_id);
}

export async function findWeddings({ q, status, page }: Filters) {
  const search = readSearch(q);
  const owners = search.email ? await ownersByEmail(search.email) : null;
  const ids = search.slug ? await weddingsBySlug(search.slug) : [];
  const either = [
    ids.length > 0 && `id.in.(${ids.join(",")})`,
    ...(search.name ? ["groom", "bride"].flatMap((side) => ["displayName", "fullName"].map((field) => `content->${side}->>${field}.ilike."%${search.name}%"`)) : []),
  ].filter(Boolean);
  if (q && (owners ? owners.length === 0 : either.length === 0)) return { items: [], total: 0, page: 1, pages: 1 };

  const query = (select: string, head: boolean) => {
    let filtered = createAdminClient().from("weddings").select(select, { count: "exact", head }).is("rsvps.deleted_at", null);
    if (owners) filtered = filtered.in("owner_id", owners);
    else if (either.length > 0) filtered = filtered.or(either.join(","));
    if (status === "chua-xuat-ban") filtered = filtered.eq("revision", 0);
    else if (status !== "tat-ca") filtered = filtered.gt("revision", 0).eq("is_visible", status === "dang-mo");
    return filtered;
  };
  const { count, error: countError } = await query("id, rsvps(count)", true);
  fail("Đếm đám cưới", countError);
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(page, pages);
  const { data, error } = await query(columns, false)
    .order("updated_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .order("id")
    .range((current - 1) * PAGE_SIZE, current * PAGE_SIZE - 1);
  fail("Đọc danh sách đám cưới", error);
  return { items: await Promise.all((data ?? []).map(toItem)), total, page: current, pages };
}

export async function readOverview() {
  const db = createAdminClient();
  const weddings = () => db.from("weddings").select("id", { count: "exact", head: true }).gt("revision", 0);
  const [users, visible, hidden, fresh, responses, recent] = await Promise.all([
    db.auth.admin.listUsers({ page: 1, perPage: 1 }),
    weddings().eq("is_visible", true),
    weddings().eq("is_visible", false),
    weddings().gte("published_at", new Date(Date.now() - WEEK).toISOString()),
    db.from("rsvps").select("id", { count: "exact", head: true }).is("deleted_at", null),
    db.from("weddings").select(columns).gt("revision", 0).is("rsvps.deleted_at", null).order("updated_at", { ascending: false }).limit(5),
  ]);
  for (const result of [users, visible, hidden, fresh, responses, recent]) fail("Đọc số liệu", result.error);
  return {
    users: "total" in users.data ? users.data.total : 0,
    visible: visible.count ?? 0,
    hidden: hidden.count ?? 0,
    fresh: fresh.count ?? 0,
    responses: responses.count ?? 0,
    recent: await Promise.all((recent.data ?? []).map(toItem)),
  };
}
export type Overview = Awaited<ReturnType<typeof readOverview>>;

export async function readWedding(id: string) {
  const { data, error } = await createAdminClient().from("weddings").select(`${columns}, created_at, published_at, content, wedding_slugs(slug)`).eq("id", id).is("rsvps.deleted_at", null).maybeSingle();
  fail("Đọc đám cưới", error);
  if (!data) return null;
  const extra = z.object({ created_at: z.string(), published_at: z.string().nullable(), content: z.unknown(), wedding_slugs: z.array(z.object({ slug: z.string() })) }).parse(data);
  const content = extra.content ? publishedContentSchema.parse(extra.content) : null;
  return {
    ...(await toItem(data)),
    createdAt: extra.created_at,
    publishedAt: extra.published_at,
    slugs: extra.wedding_slugs.map((s) => s.slug),
    photos: content ? content.photos.length + (content.coverPhoto ? 1 : 0) : 0,
    events: content?.events.map(({ id: eventId, name, date, time }) => ({ id: eventId, name, date, time })) ?? [],
  };
}
export type WeddingDetail = NonNullable<Awaited<ReturnType<typeof readWedding>>>;
