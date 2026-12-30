"use server";

import { after } from "next/server";
import { z } from "zod";
import { GUEST_LIMIT, type InviteInfo } from "@/features/guests/guests";
import { findGuest, listGuests } from "@/features/guests/repository";
import type { Guest } from "@/features/guests/schema";
import { findInvitation, findOwnedWedding } from "@/features/publish/repository";
import { pushNews } from "@/features/push/repository";
import type { Wish } from "@/features/wishes/limits";
import { readWishes } from "@/features/wishes/repository";
import { clientHash } from "@/lib/client-hash";
import { todayInVietnam } from "@/lib/dates";
import { rsvpStatus } from "@/lib/rsvp-status";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { currentUser, isAdmin } from "@/lib/supabase/user";
import { coverNames, publishedContentSchema, sortedEvents } from "@/lib/wedding";
import { listRsvps, readSeenAt, saveGuestRsvp, saveRsvp, setRsvpDeleted, setSeenAt } from "./repository";
import { replySchema, rsvpSchema, type RsvpReply, type RsvpResponse } from "./schema";

type Submitted = { ok: boolean; message: string };
const fail = (message: string): Submitted => ({ ok: false, message });
const INVALID = "Có thông tin chưa hợp lệ. Hãy kiểm tra lại rồi gửi lần nữa.";

/** Thiệp còn nhận câu trả lời này không. Trả về câu báo lỗi khi không. */
async function openInvitation(slug: unknown, reply: RsvpReply) {
  const target = z.string().safeParse(slug);
  const invitation = target.success ? await findInvitation(target.data) : null;
  if (!invitation || typeof invitation === "string") return "Thiệp này hiện không nhận câu trả lời. Hãy liên hệ cô dâu, chú rể.";
  const { content } = invitation;
  if (rsvpStatus(content, todayInVietnam()) !== "open") return "Đã hết hạn trả lời. Hãy liên hệ trực tiếp cô dâu, chú rể.";
  const eventIds = new Set(content.events.map((e) => e.id));
  if (reply.attending && reply.eventIds.some((id) => !eventIds.has(id))) return "Lịch cưới vừa thay đổi. Hãy tải lại trang rồi chọn lại lễ bạn sẽ đến.";
  return invitation;
}

const messages = {
  rate_limited: "Có quá nhiều câu trả lời gửi từ mạng này. Hãy thử lại sau 10 phút.",
  full: "Thiệp này hiện không nhận thêm câu trả lời. Hãy liên hệ cô dâu, chú rể.",
  not_found: "Thiệp này hiện không nhận thêm câu trả lời. Hãy liên hệ cô dâu, chú rể.",
};
const outcome = (result: "ok" | keyof typeof messages): Submitted => (result === "ok" ? { ok: true, message: "" } : fail(messages[result]));

/** Báo cho cặp đôi sau khi đã trả lời khách, để khách không phải chờ. */
function finish(weddingId: string, result: Parameters<typeof outcome>[0]) {
  if (result === "ok") after(() => pushNews(weddingId));
  return outcome(result);
}

export async function submitRsvp(slug: unknown, input: unknown): Promise<Submitted> {
  const answer = rsvpSchema.safeParse(input);
  if (!answer.success) return fail(INVALID);
  const invitation = await openInvitation(slug, answer.data);
  if (typeof invitation === "string") return fail(invitation);
  return finish(invitation.weddingId, await saveRsvp(invitation.weddingId, await clientHash("rsvp"), { ...answer.data, eventIds: [...new Set(answer.data.eventIds)] }));
}

/** Khách có link riêng: tên và bên lấy từ danh sách của cặp đôi, không nhận từ trình duyệt. */
export async function submitGuestRsvp(slug: unknown, code: unknown, input: unknown): Promise<Submitted> {
  const reply = replySchema.safeParse(input);
  if (!reply.success) return fail(INVALID);
  const invitation = await openInvitation(slug, reply.data);
  if (typeof invitation === "string") return fail(invitation);
  const guest = await findGuest(invitation.weddingId, code);
  if (!guest) return fail("Link mời này đã được thay. Hãy xin cô dâu, chú rể link mới.");
  if (reply.data.attending && reply.data.partySize > guest.maxParty) return fail(`Lời mời này dành cho tối đa ${guest.maxParty} người. Hãy chọn lại số người.`);
  return finish(invitation.weddingId, await saveGuestRsvp(invitation.weddingId, guest.id, await clientHash("rsvp"), { ...reply.data, eventIds: [...new Set(reply.data.eventIds)] }));
}

export type ResponsesResult =
  | { state: "unavailable" | "signed-out" | "unpublished" }
  | { state: "ready"; weddingId: string; events: { id: string; name: string }[]; responses: RsvpResponse[]; guests: Guest[]; guestLimit: number; wishes: { wishes: Wish[]; auto: boolean; /** Phần lời chúc có trên thiệp */ open: boolean }; invite: InviteInfo; /** Đã xem đến đâu */ seenAt: { answers: string; wishes: string } };

export async function getResponses(weddingId?: unknown): Promise<ResponsesResult> {
  if (!isSupabaseConfigured()) return { state: "unavailable" };
  const user = await currentUser();
  if (!user) return { state: "signed-out" };
  // Mã lấy từ URL: sai hoặc của người khác thì về thiệp mới nhất của chính tài khoản này.
  const id = z.uuid().safeParse(weddingId).data;
  const wedding = (id && (await findOwnedWedding(user.id, id))) || (await findOwnedWedding(user.id));
  if (!wedding || wedding.revision === 0 || !wedding.slug) return { state: "unpublished" };
  const content = publishedContentSchema.parse(wedding.content);
  const [guests, responses, wishes, seenAt] = await Promise.all([listGuests(wedding.id), listRsvps(wedding.id), readWishes(wedding.id), readSeenAt(wedding.id)]);
  return {
    state: "ready",
    weddingId: wedding.id,
    events: sortedEvents(content.events).map(({ id, name }) => ({ id, name: name || "Lễ chưa có tên" })),
    responses,
    seenAt,
    guests,
    wishes: { ...wishes, open: !content.hidden.includes("wishes") },
    guestLimit: isAdmin(user) ? GUEST_LIMIT.unlimited : GUEST_LIMIT.free,
    invite: { slug: wedding.slug, visible: wedding.is_visible && !wedding.locked_reason, couple: coverNames(content).join(" và "), date: content.date, deadline: rsvpStatus(content, todayInVietnam()) === "open" ? content.rsvp.deadline : "" },
  };
}

/** Cặp đôi vừa xem câu trả lời hoặc lời chúc đến thời điểm `at`. */
export async function markSeen(weddingId: unknown, kind: unknown, at: unknown) {
  const user = await currentUser();
  const wedding = user && (await findOwnedWedding(user.id, z.uuid().parse(weddingId)));
  if (wedding) await setSeenAt(wedding.id, z.enum(["answers", "wishes"]).parse(kind), z.iso.datetime({ offset: true }).parse(at));
}

/** Xoá hoặc hoàn tác xoá. Trả về false khi phiên đăng nhập đã hết. */
export async function changeRsvpDeleted(weddingId: unknown, id: unknown, deleted: unknown): Promise<boolean> {
  const user = await currentUser();
  const wedding = user && (await findOwnedWedding(user.id, z.uuid().parse(weddingId)));
  if (!wedding) return false;
  await setRsvpDeleted(wedding.id, z.uuid().parse(id), z.boolean().parse(deleted));
  return true;
}
