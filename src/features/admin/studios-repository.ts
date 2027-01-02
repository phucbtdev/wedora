import "server-only";
import { z } from "zod";
import { newOrderCode } from "@/features/billing/repository";
import { studioStatuses, type Pack } from "@/features/studio/schema";
import { createAdminClient } from "@/lib/supabase/admin";
import { scanUsers } from "./accounts-repository";
import { statusesOf, type StudioChange, type StudioFilters } from "./studio-filters";

// Mọi hàm ở đây bỏ qua Row Level Security: chỉ gọi sau khi đã kiểm tra quyền quản trị.

const PAGE_SIZE = 20;
const fail = (what: string, error: { message: string } | null) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};

const rowSchema = z.object({ owner_id: z.uuid(), name: z.string(), phone: z.string(), area: z.string(), link: z.string(), status: z.enum(studioStatuses), reason: z.string(), credits: z.int(), created_at: z.string() });
const columns = "owner_id, name, phone, area, link, status, reason, credits, created_at";

/** Chỉ mở được link web thật; chữ khác thì hiện ra để quản trị tự đọc. */
const safeLink = (link: string) => {
  const url = link && !/\s/.test(link) ? (/^https?:\/\//i.test(link) ? link : /^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(link) ? `https://${link}` : "") : "";
  return URL.canParse(url) ? url : "";
};

async function toItem(row: unknown) {
  const { owner_id, created_at, ...s } = rowSchema.parse(row);
  const db = createAdminClient();
  const [owner, made] = await Promise.all([db.auth.admin.getUserById(owner_id), db.from("weddings").select("id", { count: "exact", head: true }).eq("studio_id", owner_id)]);
  fail("Đọc tài khoản", owner.error);
  fail("Đếm thiệp của studio", made.error);
  return { ...s, id: owner_id, href: safeLink(s.link), email: owner.data.user?.email ?? "", /** Gồm cả thiệp đã giao cho cặp đôi */ made: made.count ?? 0, createdAt: created_at };
}
export type StudioItem = Awaited<ReturnType<typeof toItem>>;

export async function findStudios({ q, view, page }: StudioFilters) {
  const owners = q.includes("@") ? (await scanUsers((u) => u.email?.toLowerCase().includes(q.toLowerCase()) ?? false)).slice(0, 100).map((u) => u.id) : null;
  if (owners?.length === 0) return { items: [], total: 0, page: 1, pages: 1 };
  const digits = q.replace(/[\s.]/g, "");
  const query = (head: boolean) => {
    let filtered = createAdminClient().from("studios").select(head ? "owner_id" : columns, { count: "exact", head });
    // Tìm là tìm một studio cụ thể, nên tìm ở mọi trạng thái.
    if (owners) filtered = filtered.in("owner_id", owners);
    else if (/^\d{3,}$/.test(digits)) filtered = filtered.like("phone", `%${digits}%`);
    else if (q) filtered = filtered.ilike("name", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
    else if (view !== "tat-ca") filtered = filtered.in("status", statusesOf[view]);
    return filtered;
  };
  const { count, error: countError } = await query(true);
  fail("Đếm studio", countError);
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(page, pages);
  // Người chờ duyệt lâu nhất đứng trước để không ai bị bỏ quên.
  const { data, error } = await query(false).order("created_at", { ascending: view === "cho-duyet" && !q }).order("owner_id").range((current - 1) * PAGE_SIZE, current * PAGE_SIZE - 1);
  fail("Đọc danh sách studio", error);
  return { items: await Promise.all((data ?? []).map(toItem)), total, page: current, pages };
}

const problems: Record<string, string> = {
  not_found: "Không tìm thấy studio đang hoạt động này. Hãy tải lại trang.",
  closed: "Studio này vừa được xử lý theo cách khác. Hãy tải lại trang.",
  busy: "Tài khoản này có đơn mua gói đang chờ kiểm tra tiền. Hãy xử lý đơn đó ở mục Gói trước khi duyệt.",
};

/** Trả về câu báo lỗi, hoặc studio sau khi đổi. */
export async function applyStudioChange(input: StudioChange, adminId: string): Promise<string | StudioItem> {
  const db = createAdminClient();
  const { data, error } = input.change === "credits"
    ? await db.rpc("grant_credits", { p_owner_id: input.id, p_credits: input.credits, p_admin_id: adminId, p_code: newOrderCode() })
    : await db.rpc("decide_studio", { p_owner_id: input.id, p_status: input.change, p_reason: "reason" in input ? input.reason : "", p_admin_id: adminId });
  fail("Đổi studio", error);
  const status = z.string().parse(data);
  if (status !== "ok") return problems[status] ?? problems.closed!;
  const row = await db.from("studios").select(columns).eq("owner_id", input.id).single();
  fail("Đọc studio", row.error);
  return toItem(row.data);
}

export async function writePack({ id, credits, price, open }: Pack) {
  const { error } = await createAdminClient().from("studio_packs").upsert({ id, credits, price, is_open: open, updated_at: new Date().toISOString() });
  fail("Lưu gói lượt", error);
}
