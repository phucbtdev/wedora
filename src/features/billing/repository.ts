import "server-only";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { highestPlan, paidPlanIds, planIds, type PaidPlanId, type PlanId } from "@/lib/plans";
import { createAdminClient } from "@/lib/supabase/admin";

// Mọi hàm ở đây bỏ qua Row Level Security: nơi gọi phải kiểm tra người dùng trước.

export const orderStatuses = ["pending", "reported", "paid", "cancelled", "rejected", "refunded"] as const;
export type OrderStatus = (typeof orderStatuses)[number];

const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
/** Nội dung chuyển khoản. Bỏ các ký tự dễ nhìn nhầm như O và 0, vì nhiều người gõ tay. */
export const newOrderCode = () => `WEDORA${Array.from({ length: 6 }, () => letters[randomInt(letters.length)]).join("")}`;

const orderSchema = z.object({ id: z.uuid(), code: z.string(), plan: z.enum(paidPlanIds), from_plan: z.enum(planIds), amount: z.int(), status: z.enum(orderStatuses), handed_over_at: z.string().nullable() });
export type Order = { id: string; code: string; plan: PaidPlanId; fromPlan: PlanId; amount: number; status: OrderStatus; handedOver: boolean };

/** Đơn mua gói mới nhất của tài khoản, không tính đơn mua lượt của studio. */
export async function latestOrder(ownerId: string): Promise<Order | null> {
  const { data, error } = await createAdminClient().from("orders").select("id, code, plan, from_plan, amount, status, handed_over_at").eq("owner_id", ownerId).not("plan", "is", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error(`Đọc đơn: ${error.message}`);
  if (!data) return null;
  const { from_plan, handed_over_at, ...o } = orderSchema.parse(data);
  return { ...o, fromPlan: from_plan, handedOver: handed_over_at !== null };
}

export async function ownOrderStatus(ownerId: string, orderId: string): Promise<OrderStatus | null> {
  const { data, error } = await createAdminClient().from("orders").select("status").eq("id", orderId).eq("owner_id", ownerId).maybeSingle();
  if (error) throw new Error(`Đọc trạng thái đơn: ${error.message}`);
  return data && z.enum(orderStatuses).parse(data.status);
}

const created = z.enum(["ok", "not_found", "owned", "studio", "waiting", "changed", "too_many"]);

export async function createOrder(input: { ownerId: string; weddingId: string; from: PlanId; plan: PaidPlanId; amount: number }) {
  const { data, error } = await createAdminClient().rpc("create_order", { p_owner_id: input.ownerId, p_wedding_id: input.weddingId, p_from_plan: input.from, p_plan: input.plan, p_amount: input.amount, p_code: newOrderCode() });
  if (error) throw new Error(`Tạo đơn: ${error.message}`);
  return created.parse(data);
}

/** Khách tự đổi đơn đang chờ chuyển tiền của mình. Trả về false khi đơn không còn ở bước đó. */
export async function closeOwnOrder(ownerId: string, orderId: string, change: "reported" | "cancelled") {
  const now = new Date().toISOString();
  const values = change === "reported" ? { status: change, reported_at: now } : { status: change, closed_at: now };
  const { data, error } = await createAdminClient().from("orders").update(values).eq("id", orderId).eq("owner_id", ownerId).eq("status", "pending").select("id");
  if (error) throw new Error(`Đổi trạng thái đơn: ${error.message}`);
  return data.length > 0;
}

const accountSchema = z.object({ bank_bin: z.string(), account: z.string(), holder: z.string() });
export type PaymentAccount = { bin: string; account: string; holder: string };

/** Tài khoản nhận tiền của Wedora, null khi quản trị chưa nhập. */
export async function readPaymentAccount(): Promise<PaymentAccount | null> {
  const { data, error } = await createAdminClient().from("payment_account").select("bank_bin, account, holder").maybeSingle();
  if (error) throw new Error(`Đọc tài khoản nhận tiền: ${error.message}`);
  if (!data) return null;
  const { bank_bin, account, holder } = accountSchema.parse(data);
  return { bin: bank_bin, account, holder };
}

/** Số thiệp tài khoản đã xuất bản. */
export async function countPublished(ownerId: string): Promise<number> {
  const { count, error } = await createAdminClient().from("weddings").select("id", { count: "exact", head: true }).eq("owner_id", ownerId).gt("revision", 0);
  if (error) throw new Error(`Đếm thiệp: ${error.message}`);
  return count ?? 0;
}

/** Áp dụng cho mọi thiệp của tài khoản, như gói. */
export async function saveHideCredit(ownerId: string, hide: boolean) {
  const { data, error } = await createAdminClient().from("weddings").update({ hide_credit: hide }).eq("owner_id", ownerId).neq("plan", "free").select("id");
  if (error) throw new Error(`Đổi dòng Tạo bằng Wedora: ${error.message}`);
  return data.length > 0;
}

/** Gói của tài khoản và đơn đang chờ, để hộp xuất bản biết có cần nâng gói không. */
export async function readBilling(ownerId: string): Promise<{ plan: PlanId; waiting: boolean }> {
  const db = createAdminClient();
  const [owned, open] = await Promise.all([
    db.from("weddings").select("plan").eq("owner_id", ownerId).neq("plan", "free"),
    db.from("orders").select("id").eq("owner_id", ownerId).eq("status", "reported").limit(1),
  ]);
  // Thiếu phần này thì người dùng vẫn cần đăng nhập và sửa thiệp được; lúc xuất bản máy chủ kiểm tra lại.
  if (owned.error || open.error) console.error("Không đọc được gói", (owned.error ?? open.error)?.code);
  return { plan: highestPlan(z.array(z.object({ plan: z.enum(planIds) })).parse(owned.data ?? []).map((w) => w.plan)), waiting: (open.data?.length ?? 0) > 0 };
}
