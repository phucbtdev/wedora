import { z } from "zod";

export const eventHosts = { groom: "Nhà trai", bride: "Nhà gái", both: "Chung" } as const;

export const weddingEventSchema = z.object({
  id: z.string(),
  name: z.string(),
  host: z.enum(["groom", "bride", "both"]),
  date: z.iso.date(),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  venue: z.string(),
  address: z.string(),
});

/** Nội dung đám cưới, tách khỏi mẫu thiệp. Mới có các trường trang chủ cần; thêm dần theo mô tả sản phẩm. */
export const weddingContentSchema = z.object({
  groomName: z.string(),
  brideName: z.string(),
  date: z.iso.date(),
  events: z.array(weddingEventSchema),
});

export type WeddingEvent = z.infer<typeof weddingEventSchema>;
export type WeddingContent = z.infer<typeof weddingContentSchema>;
