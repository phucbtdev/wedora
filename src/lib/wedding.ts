import { z } from "zod";

export const eventHosts = { groom: "Nhà trai", bride: "Nhà gái", both: "Chung" } as const;
export const sectionNames = { families: "Gia đình hai bên", rsvp: "Xác nhận tham dự", story: "Câu chuyện", photos: "Album", gifts: "Mừng cưới" } as const;
export const MAX_PHOTOS = 10;
export const MAX_EVENTS = 6;

export const MAX_STORY = 20;
export const MAX_GIFTS = 4;

/** Rỗng khi người dùng chưa nhập hoặc đang gõ dở. */
const optionalDate = z.union([z.iso.date(), z.literal("")]);
const id = z.string().min(1).max(64);
const line = z.string().max(120);
const paragraph = z.string().max(1000);

const personSchema = z.object({
  displayName: line,
  fullName: line,
  rank: line,
  father: line,
  mother: line,
  hometown: line,
});

const eventSchema = z.object({
  id,
  name: line,
  host: z.enum(["groom", "bride", "both"]),
  date: optionalDate,
  time: z.union([z.string().regex(/^\d{2}:\d{2}$/), z.literal("")]),
  venue: line,
  address: z.string().max(200),
});

const photoSchema = z.object({
  id,
  /** Ảnh trên máy (data URL) hoặc địa chỉ ảnh đã tải lên */
  src: z.string().regex(/^(data:image\/|https?:\/\/)/),
  srcSet: z.string().optional(),
  /** Mã ảnh trên máy chủ, có sau khi tải lên */
  key: z.uuid().optional(),
  width: z.int().min(1).max(4000),
  height: z.int().min(1).max(4000),
});

/** Nội dung đám cưới, tách khỏi mẫu thiệp: đổi mẫu không bao giờ sửa dữ liệu này. */
export const weddingContentSchema = z.object({
  groom: personSchema,
  bride: personSchema,
  firstFamily: z.enum(["groom", "bride"]),
  date: optionalDate,
  invitation: paragraph,
  events: z.array(eventSchema).max(MAX_EVENTS),
  story: z.array(z.object({ id, when: line, title: line, text: paragraph })).max(MAX_STORY),
  photos: z.array(photoSchema).max(MAX_PHOTOS),
  gifts: z.array(z.object({ id, owner: line, bank: line, account: line })).max(MAX_GIFTS),
  /** Hạn trả lời; để trống thì nhận đến hết ngày cưới. Có mặc định để nội dung lưu trước đây vẫn đọc được. */
  rsvp: z.object({ deadline: optionalDate }).default({ deadline: "" }),
  hidden: z.array(z.enum(["families", "rsvp", "story", "photos", "gifts"])).max(5),
});

/** Nội dung lưu trên máy chủ: ảnh chỉ còn mã, địa chỉ được ghép khi đọc để sau này đổi nơi lưu ảnh dễ dàng. */
export const publishedContentSchema = weddingContentSchema.extend({
  photos: z.array(photoSchema.pick({ id: true, width: true, height: true }).extend({ key: z.uuid() })).max(MAX_PHOTOS),
});

export type WeddingContent = z.infer<typeof weddingContentSchema>;
export type PublishedContent = z.infer<typeof publishedContentSchema>;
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
