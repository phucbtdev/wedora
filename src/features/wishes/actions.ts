"use server";

import { after } from "next/server";
import { z } from "zod";
import { addressOf } from "@/features/guests/guests";
import { findGuest } from "@/features/guests/repository";
import { findInvitation, findOwnedWedding } from "@/features/publish/repository";
import { pushNews } from "@/features/push/repository";
import { clientHash } from "@/lib/client-hash";
import { currentUser } from "@/lib/supabase/user";
import type { PublicWish } from "./limits";
import { listShownWishes, saveWish, setAuto, setDeleted, setShown } from "./repository";
import { wishSchema } from "./schema";

/** Thiệp đang mở và có phần lời chúc. */
async function openBoard(slug: unknown) {
  const target = z.string().safeParse(slug);
  const invitation = target.success ? await findInvitation(target.data) : null;
  return invitation && typeof invitation === "object" && !invitation.content.hidden.includes("wishes") ? invitation : null;
}

export type SentWish = { ok: true; /** Hiện ngay hay chờ cặp đôi duyệt */ shown: boolean; wish: PublicWish } | { ok: false; message: string };

/** `code` là mã của link riêng; có mã đúng thì tên lấy từ danh sách khách, không nhận từ trình duyệt. */
export async function sendWish(slug: unknown, code: unknown, input: unknown): Promise<SentWish> {
  const fail = (message: string) => ({ ok: false as const, message });
  const wish = wishSchema.safeParse(input);
  if (!wish.success) return fail("Có thông tin chưa hợp lệ. Hãy kiểm tra lại rồi gửi lần nữa.");
  const closed = "Thiệp này hiện không nhận lời chúc. Bạn hãy nhắn trực tiếp cô dâu, chú rể.";
  const invitation = await openBoard(slug);
  if (!invitation) return fail(closed);
  const guest = code ? await findGuest(invitation.weddingId, code) : null;
  if (code && !guest) return fail("Link mời này đã được thay. Hãy xin cô dâu, chú rể link mới.");
  const signed = guest ? { ...wish.data, author: addressOf(guest) } : wish.data;
  const result = await saveWish(invitation.weddingId, await clientHash("wish"), signed);
  if (result === "rate_limited") return fail("Có quá nhiều lời chúc gửi từ mạng này. Hãy thử lại sau 10 phút.");
  if (result === "full" || result === "not_found") return fail(closed);
  after(() => pushNews(invitation.weddingId));
  return { ok: true, shown: result === "shown", wish: signed };
}

export async function moreWishes(slug: unknown, from: unknown): Promise<{ wishes: PublicWish[]; more: boolean }> {
  const start = z.int().min(0).max(5000).parse(from);
  const invitation = await openBoard(slug);
  return invitation ? listShownWishes(invitation.weddingId, start) : { wishes: [], more: false };
}

const changeSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("shown"), ids: z.array(z.uuid()).min(1).max(2000), value: z.boolean() }),
  z.object({ type: z.literal("deleted"), id: z.uuid(), value: z.boolean() }),
  z.object({ type: z.literal("auto"), value: z.boolean() }),
]);
export type WishChange = z.infer<typeof changeSchema>;

/** Cặp đôi duyệt, xoá hoặc đổi cách duyệt. Trả về câu báo lỗi, trống là đã xong. */
export async function changeWish(weddingId: unknown, input: WishChange): Promise<string> {
  const id = z.uuid().safeParse(weddingId);
  const change = changeSchema.safeParse(input);
  if (!change.success) return "Có thông tin chưa hợp lệ. Hãy tải lại trang.";
  const user = await currentUser();
  const wedding = user && id.success ? await findOwnedWedding(user.id, id.data) : null;
  if (!wedding) return "Phiên đăng nhập đã hết. Hãy tải lại trang rồi đăng nhập lại.";
  const { data } = change;
  if (data.type === "shown") await setShown(wedding.id, data.ids, data.value);
  else if (data.type === "deleted") await setDeleted(wedding.id, data.id, data.value);
  else await setAuto(wedding.id, data.value);
  return "";
}
