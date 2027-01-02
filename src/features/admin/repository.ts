import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPlans } from "@/lib/supabase/plans";
import { planIds } from "@/lib/plans";
import { publishedContentSchema } from "@/lib/wedding";
import { templates } from "@/templates";
import { scanUsers } from "./accounts-repository";
import { readSearch, type Filters, type Moderation, type Status } from "./filters";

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
  listed_at: z.string().nullable(),
  locked_reason: z.string().nullable(),
  updated_at: z.string().nullable(),
  plan: z.enum(planIds),
  groom: z.string().nullable(),
  bride: z.string().nullable(),
  date: z.string().nullable(),
  rsvps: z.array(z.object({ count: z.int() })),
  reports: z.array(z.object({ count: z.int() })),
});
const columns =
  "id, owner_id, revision, slug, template_id, is_visible, listed_at, locked_reason, updated_at, plan, groom:content->groom->>displayName, bride:content->bride->>displayName, date:content->>date, rsvps(count), reports(count)";

const fail = (what: string, error: { message: string } | null) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};
const statusOf = (w: { revision: number; is_visible: boolean; locked_reason: string | null }): Exclude<Status, "tat-ca" | "bi-bao-cao"> => (w.locked_reason ? "dang-khoa" : w.revision === 0 ? "chua-xuat-ban" : w.is_visible ? "dang-mo" : "tam-an");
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
    reports: w.reports[0]?.count ?? 0,
    plan: w.plan,
    listed: w.listed_at !== null,
    lockedReason: w.locked_reason ?? "",
    date: w.date ?? "",
    updatedAt: w.updated_at,
    responses: w.rsvps[0]?.count ?? 0,
  };
}
export type WeddingItem = Awaited<ReturnType<typeof toItem>>;

const ownersByEmail = async (email: string) => (await scanUsers((u) => u.email?.toLowerCase().includes(email) ?? false)).slice(0, 100).map((u) => u.id);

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
    let filtered = createAdminClient()
      .from("weddings")
      // Ghép thêm một lần chỉ để giữ lại thiệp có báo cáo chưa xem.
      .select(status === "bi-bao-cao" ? `${select}, reported:reports!inner(id)` : select, { count: "exact", head })
      .is("rsvps.deleted_at", null)
      .is("reports.resolved_at", null);
    if (status === "bi-bao-cao") filtered = filtered.is("reported.resolved_at", null);
    if (owners) filtered = filtered.in("owner_id", owners);
    else if (either.length > 0) filtered = filtered.or(either.join(","));
    if (status === "chua-xuat-ban") filtered = filtered.eq("revision", 0);
    else if (status === "bi-bao-cao") return filtered;
    else if (status === "dang-khoa") filtered = filtered.not("locked_at", "is", null);
    else if (status !== "tat-ca") filtered = filtered.gt("revision", 0).is("locked_at", null).eq("is_visible", status === "dang-mo");
    return filtered;
  };
  const { count, error: countError } = await query("id, rsvps(count), reports(count)", true);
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

const totalsSchema = z.array(z.object({ waiting: z.int(), month_amount: z.int(), month_orders: z.int(), total_amount: z.int() })).length(1);

export async function readTotals() {
  const { data, error } = await createAdminClient().rpc("billing_totals");
  fail("Đọc số liệu đơn", error);
  const t = totalsSchema.parse(data)[0]!;
  return { waiting: t.waiting, monthAmount: t.month_amount, monthOrders: t.month_orders, totalAmount: t.total_amount };
}

export async function readOverview() {
  const db = createAdminClient();
  const weddings = () => db.from("weddings").select("id", { count: "exact", head: true }).gt("revision", 0);
  const [users, reported, visible, fresh, responses, recent, orders, account, transfers, totals, studios] = await Promise.all([
    db.auth.admin.listUsers({ page: 1, perPage: 1 }),
    db.from("weddings").select("id, reports!inner(id)", { count: "exact", head: true }).is("reports.resolved_at", null),
    weddings().eq("is_visible", true).is("locked_at", null),
    weddings().gte("published_at", new Date(Date.now() - WEEK).toISOString()),
    db.from("rsvps").select("id", { count: "exact", head: true }).is("deleted_at", null),
    db.from("weddings").select(columns).gt("revision", 0).is("rsvps.deleted_at", null).is("reports.resolved_at", null).order("updated_at", { ascending: false }).limit(5),
    db.from("orders").select("id", { count: "exact", head: true }).eq("status", "reported"),
    db.from("payment_account").select("only_row", { count: "exact", head: true }),
    db.from("bank_transfers").select("id", { count: "exact", head: true }).neq("result", "opened").is("reviewed_at", null),
    readTotals(),
    db.from("studios").select("owner_id", { count: "exact", head: true }).eq("status", "pending"),
  ]);
  for (const result of [users, reported, visible, fresh, responses, recent, orders, account, transfers, studios]) fail("Đọc số liệu", result.error);
  return {
    users: "total" in users.data ? users.data.total : 0,
    reported: reported.count ?? 0,
    orders: orders.count ?? 0,
    studios: studios.count ?? 0,
    transfers: transfers.count ?? 0,
    hasAccount: (account.count ?? 0) > 0,
    totals,
    visible: visible.count ?? 0,
    fresh: fresh.count ?? 0,
    responses: responses.count ?? 0,
    recent: await Promise.all((recent.data ?? []).map(toItem)),
  };
}
export type Overview = Awaited<ReturnType<typeof readOverview>>;

const reportSchema = z.array(z.object({ id: z.uuid(), reason: z.string(), note: z.string(), created_at: z.string() }));

export async function readWedding(id: string) {
  const { data, error } = await createAdminClient().from("weddings").select(`${columns}, created_at, published_at, content, wedding_slugs(slug)`).eq("id", id).is("rsvps.deleted_at", null).is("reports.resolved_at", null).maybeSingle();
  fail("Đọc đám cưới", error);
  if (!data) return null;
  const reports = await createAdminClient().from("reports").select("id, reason, note, created_at").eq("wedding_id", id).is("resolved_at", null).order("created_at", { ascending: false });
  fail("Đọc báo cáo", reports.error);
  const extra = z.object({ created_at: z.string(), published_at: z.string().nullable(), content: z.unknown(), wedding_slugs: z.array(z.object({ slug: z.string() })) }).parse(data);
  const plans = await getPlans();
  const wedding = await toItem(data);
  const content = extra.content ? publishedContentSchema.parse(extra.content) : null;
  return {
    ...wedding,
    planName: plans[wedding.plan].name,
    /** Gói tặng được từ trang này */
    giftName: plans.full.name,
    openReports: reportSchema.parse(reports.data).map((r) => ({ id: r.id, reason: r.reason, note: r.note, createdAt: r.created_at })),
    createdAt: extra.created_at,
    publishedAt: extra.published_at,
    slugs: extra.wedding_slugs.map((s) => s.slug),
    photos: content ? content.photos.length + (content.coverPhoto ? 1 : 0) : 0,
    events: content?.events.map(({ id: eventId, name, date, time }) => ({ id: eventId, name, date, time })) ?? [],
  };
}
export type WeddingDetail = NonNullable<Awaited<ReturnType<typeof readWedding>>>;

/** Khoá, mở khoá, gỡ khỏi trang Các cặp đôi, hoặc bỏ qua báo cáo. Khoá xong thì báo cáo coi như đã xử lý. */
export async function moderate(input: Moderation) {
  const db = createAdminClient();
  const now = new Date().toISOString();
  if (input.change !== "dismiss") {
    const values = {
      lock: { locked_at: now, locked_reason: input.change === "lock" ? input.reason : null },
      unlock: { locked_at: null, locked_reason: null },
      unlist: { listed_at: null },
    }[input.change];
    const { error } = await db.from("weddings").update(values).eq("id", input.id);
    fail("Đổi trạng thái thiệp", error);
  }
  if (input.change === "dismiss" || input.change === "lock") {
    const { error } = await db.from("reports").update({ resolved_at: now }).eq("wedding_id", input.id).is("resolved_at", null);
    fail("Đánh dấu báo cáo đã xem", error);
  }
  return readWedding(input.id);
}
