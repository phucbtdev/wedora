"use server";

import { z } from "zod";
import { findOwnedWedding, openWedding, type StoredWedding } from "@/features/publish/repository";
import { amountFor, paidPlanIds, type PlanId } from "@/lib/plans";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getPlans, readPlans } from "@/lib/supabase/plans";
import { currentUser, isAdmin } from "@/lib/supabase/user";
import { coverNames, publishedContentSchema } from "@/lib/wedding";
import { banks } from "./banks";
import { readSepay } from "./sepay-repository";
import { closeOwnOrder, countPublished, createOrder, latestOrder, ownOrderStatus, readPaymentAccount, saveHideCredit, type Order } from "./repository";
import { vietQrImage } from "./vietqr";

export type Payment = { qr: string; bank: string; account: string; holder: string };
export type PlanState =
  | { state: "unavailable" | "signed-out" | "admin" }
  | {
      state: "ready";
      /** null khi tài khoản chưa có đám cưới nào trên máy chủ */
      weddingId: string | null;
      /** Trống khi chưa xuất bản */
      couple: string;
      plan: PlanId;
      /** Số thiệp đã xuất bản */
      used: number;
      hideCredit: boolean;
      order: Order | null;
      /** Chỉ có khi đang chờ chuyển tiền và quản trị đã nhập tài khoản nhận tiền */
      payment: Payment | null;
      /** Đơn đang mở và gói sẽ tự mở khi tiền vào */
      auto: boolean;
    };
export type PlanResult = { ok: true; plan: PlanState } | { ok: false; message: string };

const SIGNED_OUT = "Phiên đăng nhập đã hết. Hãy tải lại trang rồi đăng nhập lại.";
const STALE = "Đơn này vừa thay đổi. Hãy tải lại trang để xem trạng thái mới.";

async function stateOf(wedding: StoredWedding | null): Promise<PlanState> {
  if (!wedding) return { state: "ready", weddingId: null, couple: "", plan: "free", used: 0, hideCredit: false, order: null, payment: null, auto: false };
  const order = await latestOrder(wedding.owner_id);
  const account = order?.status === "pending" ? await readPaymentAccount() : null;
  const auto = order?.status === "pending" || order?.status === "reported" ? (await readSepay()).enabled : false;
  return {
    state: "ready",
    weddingId: wedding.id,
    couple: wedding.revision > 0 ? coverNames(publishedContentSchema.parse(wedding.content)).join(" & ") : "",
    plan: wedding.plan,
    used: await countPublished(wedding.owner_id),
    hideCredit: wedding.hide_credit,
    order,
    auto,
    payment: order && account && { qr: await vietQrImage({ bin: account.bin, account: account.account, amount: order.amount, content: order.code }), bank: banks[account.bin] ?? "", account: account.account, holder: account.holder },
  };
}

/** Mã lấy từ URL: sai hoặc của người khác thì về thiệp mới nhất của chính tài khoản này. */
async function ownWedding(userId: string, weddingId: unknown) {
  const id = z.uuid().safeParse(weddingId).data;
  return (id && (await findOwnedWedding(userId, id))) || (await findOwnedWedding(userId));
}

export async function getPlanState(weddingId?: unknown): Promise<PlanState> {
  if (!isSupabaseConfigured()) return { state: "unavailable" };
  const user = await currentUser();
  if (!user) return { state: "signed-out" };
  if (isAdmin(user)) return { state: "admin" };
  return stateOf(await ownWedding(user.id, weddingId));
}

/** Hỏi nhẹ trong lúc chờ tiền vào: đơn đã sang trạng thái khác chưa. */
export async function orderMoved(orderId: unknown, from: unknown): Promise<boolean> {
  const user = await currentUser();
  const status = user && (await ownOrderStatus(user.id, z.uuid().parse(orderId)));
  return Boolean(status) && status !== z.string().parse(from);
}

export async function registerPlan(weddingId: unknown, input: unknown): Promise<PlanResult> {
  const user = await currentUser();
  if (!user) return { ok: false, message: SIGNED_OUT };
  if (isAdmin(user)) return { ok: false, message: "Tài khoản quản trị dùng được mọi mẫu, không cần đăng ký gói." };
  const plan = z.enum(paidPlanIds).parse(input);
  const wedding = (await ownWedding(user.id, weddingId)) ?? (await openWedding(user.id, null, 1));
  const plans = await readPlans();
  // Giá luôn tính lại ở máy chủ, không nhận từ trình duyệt.
  const amount = amountFor(plans, wedding.plan, plan);
  if (amount === null) return { ok: false, message: `Gói ${plans[plan].name} đang không nhận đăng ký, hoặc tài khoản của bạn đã có gói này. Hãy tải lại trang.` };
  const result = await createOrder({ ownerId: user.id, weddingId: wedding.id, from: wedding.plan, plan, amount });
  if (result === "too_many") return { ok: false, message: "Bạn đã đổi gói quá nhiều lần hôm nay. Hãy nhắn Wedora để được hỗ trợ." };
  if (result === "waiting") return { ok: false, message: "Đơn trước của bạn đang chờ Wedora kiểm tra. Muốn đổi gói, hãy nhắn Wedora." };
  if (result !== "ok") return { ok: false, message: STALE };
  return { ok: true, plan: await stateOf(await findOwnedWedding(user.id, wedding.id)) };
}

export async function changeOrder(weddingId: unknown, orderId: unknown, change: unknown): Promise<PlanResult> {
  const user = await currentUser();
  if (!user) return { ok: false, message: SIGNED_OUT };
  const done = await closeOwnOrder(user.id, z.uuid().parse(orderId), z.enum(["reported", "cancelled"]).parse(change));
  return done ? { ok: true, plan: await stateOf(await ownWedding(user.id, weddingId)) } : { ok: false, message: STALE };
}

export async function changeCredit(hide: unknown): Promise<{ ok: true } | { ok: false; message: string }> {
  const user = await currentUser();
  if (!user) return { ok: false, message: SIGNED_OUT };
  const saved = await saveHideCredit(user.id, z.boolean().parse(hide));
  return saved ? { ok: true } : { ok: false, message: `Tắt dòng này cần gói ${(await getPlans()).full.name}. Hãy tải lại trang.` };
}
