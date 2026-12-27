import { z } from "zod";

export const eventHosts = { groom: "Nhà trai", bride: "Nhà gái", both: "Chung" } as const;
export const sectionNames = { families: "Gia đình hai bên", story: "Câu chuyện", photos: "Album", gifts: "Mừng cưới" } as const;
export const MAX_PHOTOS = 10;
export const MAX_EVENTS = 6;

/** Rỗng khi người dùng chưa nhập hoặc đang gõ dở. */
const optionalDate = z.union([z.iso.date(), z.literal("")]);

const personSchema = z.object({
  displayName: z.string(),
  fullName: z.string(),
  rank: z.string(),
  father: z.string(),
  mother: z.string(),
  hometown: z.string(),
});

const eventSchema = z.object({
  id: z.string(),
  name: z.string(),
  host: z.enum(["groom", "bride", "both"]),
  date: optionalDate,
  time: z.union([z.string().regex(/^\d{2}:\d{2}$/), z.literal("")]),
  venue: z.string(),
  address: z.string(),
});

/** Nội dung đám cưới, tách khỏi mẫu thiệp: đổi mẫu không bao giờ sửa dữ liệu này. */
export const weddingContentSchema = z.object({
  groom: personSchema,
  bride: personSchema,
  firstFamily: z.enum(["groom", "bride"]),
  date: optionalDate,
  invitation: z.string(),
  events: z.array(eventSchema).max(MAX_EVENTS),
  story: z.array(z.object({ id: z.string(), when: z.string(), title: z.string(), text: z.string() })),
  photos: z.array(z.object({ id: z.string(), src: z.string().startsWith("data:image/"), width: z.number(), height: z.number() })).max(MAX_PHOTOS),
  gifts: z.array(z.object({ id: z.string(), owner: z.string(), bank: z.string(), account: z.string() })),
  hidden: z.array(z.enum(["families", "story", "photos", "gifts"])),
});

export type WeddingContent = z.infer<typeof weddingContentSchema>;
export type Person = WeddingContent["groom"];
export type WeddingEvent = WeddingContent["events"][number];
export type StoryItem = WeddingContent["story"][number];
export type Photo = WeddingContent["photos"][number];
export type Gift = WeddingContent["gifts"][number];
export type SectionKey = keyof typeof sectionNames;

/** Tên trên bìa; có chữ thay thế để bìa không bị trống khi đang gõ. */
export const coverNames = (c: WeddingContent): [string, string] => [c.groom.displayName.trim() || "Chú rể", c.bride.displayName.trim() || "Cô dâu"];

/** Xếp theo thời gian; lễ chưa có ngày nằm cuối. */
export const sortedEvents = (events: WeddingEvent[]) =>
  [...events].sort((a, b) => `${a.date || "9999"}T${a.time || "99"}`.localeCompare(`${b.date || "9999"}T${b.time || "99"}`));
