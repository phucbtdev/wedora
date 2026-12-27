import { z } from "zod";
import { MAX_EVENTS } from "@/lib/wedding";
import { MAX_PARTY } from "./limits";

export const rsvpSchema = z
  .object({
    id: z.uuid(),
    guestName: z.string().trim().min(1).max(80),
    side: z.enum(["groom", "bride"]),
    attending: z.boolean(),
    eventIds: z.array(z.string().max(64)).max(MAX_EVENTS),
    partySize: z.int().min(1).max(MAX_PARTY),
    note: z.string().trim().max(300),
  })
  .refine((r) => !r.attending || r.eventIds.length > 0);

export type RsvpAnswer = z.infer<typeof rsvpSchema>;
export type RsvpResponse = RsvpAnswer & { createdAt: string; updatedAt: string };
