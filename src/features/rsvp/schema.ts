import { z } from "zod";
import { MAX_EVENTS } from "@/lib/wedding";
import { MAX_PARTY } from "./limits";

const reply = z.object({
  attending: z.boolean(),
  eventIds: z.array(z.string().max(64)).max(MAX_EVENTS),
  partySize: z.int().min(1).max(MAX_PARTY),
  note: z.string().trim().max(300),
});
const hasEvent = (r: z.infer<typeof reply>) => !r.attending || r.eventIds.length > 0;

/** Phần trả lời, không gồm người trả lời: khách có link riêng thì tên và bên lấy từ danh sách. */
export const replySchema = reply.refine(hasEvent);
export const rsvpSchema = reply.extend({ id: z.uuid(), guestName: z.string().trim().min(1).max(80), side: z.enum(["groom", "bride"]) }).refine(hasEvent);

export type RsvpReply = z.infer<typeof replySchema>;
export type RsvpAnswer = z.infer<typeof rsvpSchema>;
export type RsvpResponse = RsvpAnswer & { /** Khách trong danh sách, null khi chưa đối chiếu */ guestId: string | null; createdAt: string; /** Lúc khách gửi, null khi cặp đôi ghi giúp */ sentAt: string | null; updatedAt: string };
