import "server-only";
import { z } from "zod";
import { banks } from "@/features/billing/banks";
import { newOrderCode, orderStatuses, readPaymentAccount, type PaymentAccount } from "@/features/billing/repository";
import { markReviewed } from "@/features/billing/sepay-repository";
import { vietQrImage } from "@/features/billing/vietqr";
import { deletePhotos, listPhotoKeys } from "@/features/publish/repository";
import { paidPlanIds, type Plan } from "@/lib/plans";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPlans } from "@/lib/supabase/plans";
import { scanUsers } from "./accounts-repository";
import type { PaymentAccountInput, OrderChange, OrderFilters, OrderView } from "./order-filters";

// Mọi hàm ở đây bỏ qua Row Level Security: chỉ gọi sau khi đã kiểm tra quyền quản trị.

const PAGE_SIZE = 20;
const fail = (what: string, error: { message: string } | null) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};

const rowSchema = z.object({
  id: z.uuid(), code: z.string(), owner_id: z.uuid().nullable(), plan: z.enum(paidPlanIds).nullable(), credits: z.int().nullable(), amount: z.int(), status: z.enum(orderStatuses),
  created_at: z.string(), reported_at: z.string().nullable(), closed_at: z.string().nullable(), handed_over_at: z.string().nullable(),
  weddings: z.object({ slug: z.string().nullable(), groom: z.string().nullable(), bride: z.string().nullable() }).nullable(),
  bank_transfers: z.array(z.object({ result: z.string() })),
});
const columns = "id, code, owner_id, plan, credits, amount, status, created_at, reported_at, closed_at, handed_over_at, weddings(slug, groom:content->groom->>displayName, bride:content->bride->>displayName), bank_transfers(result)";

async function toItem(row: unknown) {
  const o = rowSchema.parse(row);
  const owner = o.owner_id && (await createAdminClient().auth.admin.getUserById(o.owner_id));
  if (owner) fail("Đọc tài khoản", owner.error);
  return {
    id: o.id, code: o.code, plan: o.plan, /** Số lượt studio mua, null với đơn mua gói */ credits: o.credits,
    planName: o.plan ? (await getPlans())[o.plan].name : `${o.credits} lượt studio`, amount: o.amount, status: o.status,
    email: (owner && owner.data.user?.email) || "",
    /** Trống khi chưa xuất bản hoặc thiệp đã bị xoá */
    couple: [o.weddings?.groom, o.weddings?.bride].filter(Boolean).join(" & "),
    slug: o.weddings?.slug ?? null,
    gone: o.credits === null ? o.weddings === null : o.owner_id === null,
    /** Gói tự mở nhờ tin của SePay */
    auto: o.bank_transfers.some((t) => t.result === "opened" || t.result === "over"),
    createdAt: o.created_at, reportedAt: o.reported_at, closedAt: o.closed_at, handedOverAt: o.handed_over_at,
  };
}
export type OrderItem = Awaited<ReturnType<typeof toItem>>;

const statusesOf: Record<Exclude<OrderView, "tat-ca">, (typeof orderStatuses)[number][]> = { "cho-kiem-tra": ["reported"], "chua-chuyen": ["pending"], "da-mo": ["paid"], "da-dong": ["cancelled", "rejected", "refunded"] };
export async function findOrders({ q, view, page }: OrderFilters) {
  const owners = q.includes("@") ? (await scanUsers((u) => u.email?.toLowerCase().includes(q.toLowerCase()) ?? false)).slice(0, 100).map((u) => u.id) : null;
  const code = q.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (q && (owners ? owners.length === 0 : !code)) return { items: [], total: 0, page: 1, pages: 1 };
  const query = (head: boolean) => {
    let filtered = createAdminClient().from("orders").select(head ? "id" : columns, { count: "exact", head });
    // Tìm mã hay email là tìm một đơn cụ thể, nên tìm ở mọi trạng thái, không cần đoán đơn đang ở mục nào.
    if (owners) filtered = filtered.in("owner_id", owners);
    else if (q) filtered = filtered.like("code", `%${code}%`);
    else if (view !== "tat-ca") filtered = filtered.in("status", statusesOf[view]);
    return filtered;
  };
  const { count, error: countError } = await query(true);
  fail("Đếm đơn", countError);
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(page, pages);
  // Đơn chờ lâu nhất đứng trước để không ai bị bỏ quên; các mục khác thì mới nhất trước.
  const { data, error } = await query(false).order("created_at", { ascending: view === "cho-kiem-tra" && !q }).order("id").range((current - 1) * PAGE_SIZE, current * PAGE_SIZE - 1);
  fail("Đọc danh sách đơn", error);
  return { items: await Promise.all((data ?? []).map(toItem)), total, page: current, pages };
}

async function readOrder(id: string) {
  const { data, error } = await createAdminClient().from("orders").select(columns).eq("id", id).maybeSingle();
  fail("Đọc đơn", error);
  return data && toItem(data);
}

const problems: Record<string, string> = {
  not_found: "Không tìm thấy đơn hoặc thiệp này. Hãy tải lại trang.",
  gone: "Khách đã xoá thiệp hoặc tài khoản nên không còn nơi để mở gói. Hãy liên hệ khách để trả lại tiền.",
  closed: "Đơn này vừa được xử lý theo cách khác. Hãy tải lại trang.",
  newer: "Thiệp này đã lên gói cao hơn. Hãy thu hồi đơn của gói cao hơn trước.",
  spent: "Studio đã dùng bớt lượt của đơn này nên không thu hồi được nữa.",
  owned: "Thiệp này đã có gói đó hoặc cao hơn.",
};

/** Trả về câu báo lỗi, hoặc đơn sau khi đổi. */
export async function applyOrderChange(input: OrderChange, adminId: string): Promise<string | OrderItem> {
  const db = createAdminClient();
  let status: string;
  if (input.change === "handOver") {
    const { data, error } = await db.rpc("hand_over", { p_order_id: input.id, p_admin_id: adminId, p_wedding_id: input.weddingId });
    fail("Bàn giao thiệp", error);
    const [result] = z.array(z.object({ status: z.string(), removed: z.uuid().nullable() })).length(1).parse(data);
    status = result!.status;
    // Thiệp đã bàn giao xong; ảnh của đám cưới trống chưa dọn được thì không ảnh hưởng ai.
    if (result!.removed) await listPhotoKeys(result!.removed).then((keys) => deletePhotos(result!.removed!, [...keys])).catch((e: unknown) => console.error("Không dọn được ảnh của đám cưới trống", e));
  } else {
    const { data, error } = input.change === "refund"
      ? await db.rpc("refund_order", { p_order_id: input.id, p_admin_id: adminId })
      : await db.rpc("settle_order", { p_order_id: input.id, p_admin_id: adminId, p_paid: input.change === "confirm" });
    fail("Xử lý đơn", error);
    status = z.string().parse(data);
    // Quản trị vừa mở gói cho khoản tiền chưa tự khớp, nên không cần nhắc nữa.
    if (status === "ok" && input.change === "confirm") await markReviewed({ order_id: input.id });
  }
  if (status !== "ok") return problems[status] ?? problems.closed!;
  return (await readOrder(input.id)) ?? problems.not_found!;
}

export async function grantFull(weddingId: string, adminId: string): Promise<string> {
  const { data, error } = await createAdminClient().rpc("grant_plan", { p_wedding_id: weddingId, p_plan: "full", p_admin_id: adminId, p_code: newOrderCode() });
  fail("Tặng gói", error);
  return data === "ok" ? "" : (problems[z.string().parse(data)] ?? problems.not_found!);
}

export async function readAccountView() {
  const account = await readPaymentAccount();
  // Mã thử để quản trị quét kiểm tra đúng tài khoản trước khi khách chuyển tiền thật.
  return { account, test: account && banks[account.bin] ? await vietQrImage({ bin: account.bin, account: account.account, amount: 1000, content: "WEDORA THU" }) : null };
}
export type PaymentAccountView = { account: PaymentAccount | null; test: string | null };

export async function writePaymentAccount(account: PaymentAccountInput) {
  const table = createAdminClient().from("payment_account");
  const { error } = account
    ? await table.upsert({ only_row: true, bank_bin: account.bin, account: account.account, holder: account.holder, updated_at: new Date().toISOString() })
    : await table.delete().eq("only_row", true);
  fail("Lưu tài khoản nhận tiền", error);
}

export async function writePlan({ id, name, note, price, open, weddings, photos, guests, months, perks }: Plan) {
  const { error } = await createAdminClient().from("plan_settings").upsert({ plan_id: id, name, note, price, is_open: open, weddings, photos, guests, months, perks, updated_at: new Date().toISOString() });
  fail("Lưu gói", error);
}
