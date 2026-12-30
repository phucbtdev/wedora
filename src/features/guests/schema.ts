import { z } from "zod";
import { MAX_PARTY } from "@/features/rsvp/limits";

const single = (max: number) => z.string().trim().max(max).refine((s) => !/[\r\n\t]/.test(s));

export const guestSchema = z.object({
  id: z.uuid(),
  name: single(80).min(1),
  /** Cách gọi trên thiệp, trống thì dùng tên */
  salutation: single(80),
  side: z.enum(["groom", "bride"]),
  maxParty: z.int().min(1).max(MAX_PARTY),
  /** Chỉ cặp đôi thấy */
  note: single(300),
});

export type GuestInput = z.infer<typeof guestSchema>;
export type Guest = GuestInput & { code: string; /** Trống khi chưa gửi lời mời */ sentAt: string; createdAt: string };

export const guestCodeSchema = z.string().regex(/^[a-z2-9]{12}$/);
