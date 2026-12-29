"use server";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { findInvitation, findOwnedWedding } from "@/features/publish/repository";
import { todayInVietnam } from "@/lib/dates";
import { rsvpStatus } from "@/lib/rsvp-status";
import { isSupabaseConfigured, supabaseConfig } from "@/lib/supabase/config";
import { currentUser } from "@/lib/supabase/user";
import { publishedContentSchema, sortedEvents } from "@/lib/wedding";
import { listRsvps, saveRsvp, setRsvpDeleted } from "./repository";
import { rsvpSchema, type RsvpResponse } from "./schema";

/** Phân biệt nơi gửi để giới hạn tần suất, mà không lưu địa chỉ IP của khách. */
async function clientHash() {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  return createHmac("sha256", supabaseConfig().secretKey).update(`rsvp:${ip}`).digest("hex").slice(0, 32);
}

export async function submitRsvp(slug: unknown, input: unknown): Promise<{ ok: boolean; message: string }> {
  const fail = (message: string) => ({ ok: false, message });
  const answer = rsvpSchema.safeParse(input);
  const target = z.string().safeParse(slug);
  if (!answer.success || !target.success) return fail("Có thông tin chưa hợp lệ. Hãy kiểm tra lại rồi gửi lần nữa.");

  const invitation = await findInvitation(target.data);
  if (!invitation || invitation === "hidden") return fail("Thiệp này hiện không nhận câu trả lời. Hãy liên hệ cô dâu, chú rể.");
  const { content, weddingId } = invitation;
  if (rsvpStatus(content, todayInVietnam()) !== "open") return fail("Đã hết hạn trả lời. Hãy liên hệ trực tiếp cô dâu, chú rể.");
  const eventIds = new Set(content.events.map((e) => e.id));
  if (answer.data.attending && answer.data.eventIds.some((id) => !eventIds.has(id))) {
    return fail("Lịch cưới vừa thay đổi. Hãy tải lại trang rồi chọn lại lễ bạn sẽ đến.");
  }

  switch (await saveRsvp(weddingId, await clientHash(), { ...answer.data, eventIds: [...new Set(answer.data.eventIds)] })) {
    case "ok":
      return { ok: true, message: "" };
    case "rate_limited":
      return fail("Có quá nhiều câu trả lời gửi từ mạng này. Hãy thử lại sau 10 phút.");
    case "full":
    case "not_found":
      return fail("Thiệp này hiện không nhận thêm câu trả lời. Hãy liên hệ cô dâu, chú rể.");
  }
}

export type ResponsesResult =
  | { state: "unavailable" | "signed-out" | "unpublished" }
  | { state: "ready"; weddingId: string; events: { id: string; name: string }[]; responses: RsvpResponse[] };

export async function getResponses(weddingId?: unknown): Promise<ResponsesResult> {
  if (!isSupabaseConfigured()) return { state: "unavailable" };
  const user = await currentUser();
  if (!user) return { state: "signed-out" };
  // Mã lấy từ URL: sai hoặc của người khác thì về thiệp mới nhất của chính tài khoản này.
  const id = z.uuid().safeParse(weddingId).data;
  const wedding = (id && (await findOwnedWedding(user.id, id))) || (await findOwnedWedding(user.id));
  if (!wedding || wedding.revision === 0 || !wedding.slug) return { state: "unpublished" };
  const { events } = publishedContentSchema.parse(wedding.content);
  return { state: "ready", weddingId: wedding.id, events: sortedEvents(events).map(({ id, name }) => ({ id, name: name || "Lễ chưa có tên" })), responses: await listRsvps(wedding.id) };
}

/** Xoá hoặc hoàn tác xoá. Trả về false khi phiên đăng nhập đã hết. */
export async function changeRsvpDeleted(weddingId: unknown, id: unknown, deleted: unknown): Promise<boolean> {
  const user = await currentUser();
  const wedding = user && (await findOwnedWedding(user.id, z.uuid().parse(weddingId)));
  if (!wedding) return false;
  await setRsvpDeleted(wedding.id, z.uuid().parse(id), z.boolean().parse(deleted));
  return true;
}
