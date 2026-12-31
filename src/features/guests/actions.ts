"use server";

import { z } from "zod";
import { findOwnedWedding } from "@/features/publish/repository";
import { matchRsvp, saveGuestRsvp } from "@/features/rsvp/repository";
import { replySchema } from "@/features/rsvp/schema";
import { planCeiling } from "@/lib/plans";
import { getPlans } from "@/lib/supabase/plans";
import { currentUser, isAdmin } from "@/lib/supabase/user";
import { publishedContentSchema } from "@/lib/wedding";
import { insertGuests, renewCode, setDeleted, setSent, updateGuest } from "./repository";
import { guestSchema } from "./schema";

// Mọi hàm trả về câu báo lỗi, trống là đã xong.
const SIGNED_OUT = "Phiên đăng nhập đã hết. Hãy tải lại trang rồi đăng nhập lại.";
const GONE = "Không còn khách này trong danh sách. Hãy tải lại trang.";
const INVALID = "Có thông tin chưa hợp lệ. Hãy kiểm tra lại.";

/** Đám cưới của chính người đang đăng nhập. */
async function owned(weddingId: unknown) {
  const id = z.uuid().safeParse(weddingId);
  const user = await currentUser();
  const wedding = user && id.success ? await findOwnedWedding(user.id, id.data) : null;
  return wedding && user ? { wedding, limit: isAdmin(user) ? planCeiling.guests : (await getPlans())[wedding.plan].guests } : null;
}

export async function addGuests(weddingId: unknown, input: unknown): Promise<string> {
  const guests = z.array(guestSchema).min(1).max(planCeiling.guests).safeParse(input);
  if (!guests.success) return INVALID;
  const mine = await owned(weddingId);
  if (!mine) return SIGNED_OUT;
  const result = await insertGuests(mine.wedding.id, mine.limit, guests.data);
  return result === "ok" ? "" : result === "full" ? `Mỗi thiệp có tối đa ${mine.limit} khách trong danh sách. Hãy bớt khách rồi thêm lại; khách còn lại vẫn mời được bằng link chung.` : SIGNED_OUT;
}

export async function editGuest(weddingId: unknown, input: unknown): Promise<string> {
  const guest = guestSchema.safeParse(input);
  if (!guest.success) return INVALID;
  const mine = await owned(weddingId);
  if (!mine) return SIGNED_OUT;
  return (await updateGuest(mine.wedding.id, guest.data)) ? "" : GONE;
}

const changeSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("sent"), id: z.uuid(), value: z.boolean() }),
  z.object({ type: z.literal("deleted"), id: z.uuid(), value: z.boolean() }),
  z.object({ type: z.literal("link"), id: z.uuid() }),
]);
export type GuestChange = z.infer<typeof changeSchema>;

export async function changeGuest(weddingId: unknown, input: GuestChange): Promise<string> {
  const change = changeSchema.safeParse(input);
  if (!change.success) return INVALID;
  const mine = await owned(weddingId);
  if (!mine) return SIGNED_OUT;
  const { wedding } = mine;
  const { data } = change;
  const done = data.type === "link" ? await renewCode(wedding.id, data.id) : data.type === "sent" ? await setSent(wedding.id, data.id, data.value) : await setDeleted(wedding.id, data.id, data.value);
  return done ? "" : GONE;
}

/** Cặp đôi ghi giúp khách trả lời qua điện thoại. Không theo hạn trả lời, vì cặp đôi là người chốt. */
export async function answerForGuest(weddingId: unknown, guestId: unknown, input: unknown): Promise<string> {
  const reply = replySchema.safeParse(input);
  const id = z.uuid().safeParse(guestId);
  if (!reply.success || !id.success) return INVALID;
  const mine = await owned(weddingId);
  if (!mine) return SIGNED_OUT;
  if (mine.wedding.revision === 0) return INVALID;
  const events = new Set(publishedContentSchema.parse(mine.wedding.content).events.map((e) => e.id));
  if (reply.data.attending && reply.data.eventIds.some((e) => !events.has(e))) return "Lịch cưới vừa thay đổi. Hãy tải lại trang rồi chọn lại lễ.";
  return (await saveGuestRsvp(mine.wedding.id, id.data, null, reply.data)) === "ok" ? "" : GONE;
}

/** Ghép câu trả lời từ link chung với một khách; `guestId` null là bỏ ghép. */
export async function matchAnswer(weddingId: unknown, rsvpId: unknown, guestId: unknown): Promise<string> {
  const ids = z.object({ rsvp: z.uuid(), guest: z.uuid().nullable() }).safeParse({ rsvp: rsvpId, guest: guestId });
  if (!ids.success) return INVALID;
  const mine = await owned(weddingId);
  if (!mine) return SIGNED_OUT;
  const result = await matchRsvp(mine.wedding.id, ids.data.rsvp, ids.data.guest);
  return result === "ok" ? "" : result === "answered" ? "Khách này đã có câu trả lời khác. Hãy tải lại trang để xem." : GONE;
}
