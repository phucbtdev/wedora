"use server";

import { z } from "zod";
import { refreshCouples } from "@/features/couples/refresh";
import { closeOwnOrder } from "@/features/billing/repository";
import { paymentOf, type Payment } from "@/features/billing/payment";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { currentUser, isAdmin } from "@/lib/supabase/user";
import { activeStudio, claimWedding, closeClaim, countHandedOver, createCreditOrder, listCreditOrders, openClaim, readHideCredit, readPacks, readStudio, registerStudio, type CreditOrder } from "./repository";
import { claimCodeSchema, studioSchema, type Pack } from "./schema";

export type StudioState =
  | { state: "unavailable" | "signed-out" | "admin" | "new" | "pending" }
  | { state: "rejected" | "suspended"; reason: string }
  | {
      state: "approved";
      name: string;
      credits: number;
      /** Số thiệp đã giao cho cặp đôi */
      handedOver: number;
      /** Gói lượt đang bán */
      packs: Pack[];
      /** Đơn đang mở, null khi không có */
      order: CreditOrder | null;
      payment: Payment | null;
      auto: boolean;
      history: CreditOrder[];
      /** Ẩn dòng "Tạo bằng Wedora" trên mọi thiệp; null khi chưa có thiệp */
      hideCredit: boolean | null;
    };
type Failure = { ok: false; message: string };
export type StudioResult = { ok: true; studio: StudioState } | Failure;

const SIGNED_OUT: Failure = { ok: false, message: "Phiên đăng nhập đã hết. Hãy tải lại trang rồi đăng nhập lại." };
const STALE: Failure = { ok: false, message: "Thông tin vừa thay đổi. Hãy tải lại trang để xem trạng thái mới." };

async function stateOf(userId: string): Promise<StudioState> {
  const studio = await readStudio(userId);
  if (!studio) return { state: "new" };
  if (studio.status === "pending") return { state: "pending" };
  if (studio.status !== "approved") return { state: studio.status, reason: studio.reason };
  const [orders, packs, handedOver, hideCredit] = await Promise.all([listCreditOrders(userId), readPacks(), countHandedOver(userId), readHideCredit(userId)]);
  const order = orders.find((o) => o.status === "pending" || o.status === "reported") ?? null;
  return { state: "approved", name: studio.name, credits: studio.credits, handedOver, hideCredit, packs: packs.filter((p) => p.open), order, ...(await paymentOf(order)), history: orders.filter((o) => o !== order) };
}

export async function getStudioState(): Promise<StudioState> {
  if (!isSupabaseConfigured()) return { state: "unavailable" };
  const user = await currentUser();
  if (!user) return { state: "signed-out" };
  return isAdmin(user) ? { state: "admin" } : stateOf(user.id);
}

export async function applyAsStudio(input: unknown): Promise<StudioResult> {
  const user = await currentUser();
  if (!user) return SIGNED_OUT;
  if (isAdmin(user)) return { ok: false, message: "Tài khoản quản trị tạo được mọi thiệp, không cần đăng ký studio." };
  const parsed = studioSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]!.message };
  return (await registerStudio(user.id, parsed.data)) ? { ok: true, studio: await stateOf(user.id) } : STALE;
}

export async function buyCredits(packId: unknown): Promise<StudioResult> {
  const user = await currentUser();
  if (!user) return SIGNED_OUT;
  const id = z.int().parse(packId);
  // Số lượt và giá luôn đọc lại ở máy chủ, không nhận từ trình duyệt.
  const pack = (await readPacks()).find((p) => p.id === id && p.open);
  if (!pack) return { ok: false, message: "Gói lượt này đang ngừng bán. Hãy tải lại trang để xem các gói khác." };
  const result = await createCreditOrder(user.id, pack);
  if (result === "waiting") return { ok: false, message: "Đơn trước của bạn đang chờ Wedora kiểm tra. Hãy đợi đơn đó xong rồi mua tiếp." };
  if (result === "too_many") return { ok: false, message: "Bạn đã tạo quá nhiều đơn hôm nay. Hãy nhắn Wedora để được hỗ trợ." };
  return result === "ok" ? { ok: true, studio: await stateOf(user.id) } : STALE;
}

export async function changeCreditOrder(orderId: unknown, change: unknown): Promise<StudioResult> {
  const user = await currentUser();
  if (!user) return SIGNED_OUT;
  const done = await closeOwnOrder(user.id, z.uuid().parse(orderId), z.enum(["reported", "cancelled"]).parse(change));
  return done ? { ok: true, studio: await stateOf(user.id) } : STALE;
}

export async function shareClaim(weddingId: unknown): Promise<Failure | { ok: true; code: string; expiresAt: string }> {
  const user = await currentUser();
  if (!user) return SIGNED_OUT;
  const id = z.uuid().parse(weddingId);
  const claim = (await activeStudio(user.id)) && (await openClaim(user.id, id));
  return claim ? { ok: true, ...claim } : { ok: false, message: "Không giao được thiệp này. Hãy tải lại trang rồi thử lại." };
}

export async function cancelClaim(weddingId: unknown): Promise<Failure | { ok: true }> {
  const user = await currentUser();
  if (!user) return SIGNED_OUT;
  return (await closeClaim(user.id, z.uuid().parse(weddingId))) ? { ok: true } : STALE;
}

export async function acceptClaim(code: unknown): Promise<Failure | { ok: true }> {
  const user = await currentUser();
  if (!user) return SIGNED_OUT;
  if (isAdmin(user)) return { ok: false, message: "Tài khoản quản trị không nhận thiệp được. Hãy đăng nhập bằng tài khoản của cặp đôi." };
  const parsed = claimCodeSchema.safeParse(code);
  const result = parsed.success ? await claimWedding(user.id, parsed.data) : "gone";
  if (result === "ok") {
    refreshCouples();
    return { ok: true };
  }
  return {
    ok: false,
    message: {
      gone: "Link này đã được dùng, đã huỷ hoặc hết hạn. Hãy nhờ studio gửi link mới.",
      own: "Thiệp này đang ở tài khoản của bạn. Hãy gửi link cho cặp đôi để họ tự nhận.",
      studio: "Tài khoản studio không nhận thiệp được. Hãy đăng nhập bằng tài khoản của cặp đôi.",
    }[result],
  };
}
