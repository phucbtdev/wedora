import { z } from "zod";
import { MAX_EVENTS, MAX_GIFTS, MAX_PHOTOS, MAX_SCHEDULE, MAX_STORY, type sectionNames } from "./wedding-view";

export * from "./wedding-view";

/** Rỗng khi người dùng chưa nhập hoặc đang gõ dở. */
const optionalDate = z.union([z.iso.date(), z.literal("")]);
const optionalTime = z.union([z.string().regex(/^\d{2}:\d{2}$/), z.literal("")]);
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
  time: optionalTime,
  venue: line,
  address: z.string().max(200),
  /** Các mốc giờ trong lễ. Có mặc định để nội dung lưu trước đây vẫn đọc được. */
  schedule: z.array(z.object({ id, time: optionalTime, title: line })).max(MAX_SCHEDULE).default([]),
});

const photoSchema = z.object({
  id,
  /** Ảnh trên máy (data URL), địa chỉ ảnh đã tải lên, hoặc ảnh mẫu của Wedora */
  src: z.string().regex(/^(data:image\/|https?:\/\/|\/anh-mau\/[a-z0-9-]+\.svg$)/),
  srcSet: z.string().optional(),
  /** Mã ảnh trên máy chủ, có sau khi tải lên */
  key: z.uuid().optional(),
  width: z.int().min(1).max(4000),
  height: z.int().min(1).max(4000),
});

/** Ảnh thật thay cho tranh trên bìa. Mẫu nào cũng dùng chung ảnh này, chỉ khác khung. */
const coverPhotoSchema = photoSchema.extend({
  /** Phần ảnh được giữ lại khi khung cắt bớt: 0 là mép trên hoặc trái, 100 là mép dưới hoặc phải */
  focus: z.int().min(0).max(100),
});

const giftSchema = z.object({
  id,
  owner: line,
  bank: line,
  account: line,
  /** Ảnh mã QR nhận tiền. Có mặc định để nội dung lưu trước đây vẫn đọc được. */
  qr: photoSchema.nullable().default(null),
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
  /** Để trống thì bìa dùng tranh của mẫu. Có mặc định để nội dung lưu trước đây vẫn đọc được. */
  coverPhoto: coverPhotoSchema.nullable().default(null),
  photos: z.array(photoSchema).max(MAX_PHOTOS),
  gifts: z.array(giftSchema).max(MAX_GIFTS),
  /** Hạn trả lời; để trống thì nhận đến hết ngày cưới. Có mặc định để nội dung lưu trước đây vẫn đọc được. */
  rsvp: z.object({ deadline: optionalDate }).default({ deadline: "" }),
  /** "auto": bản nhạc đi theo mẫu, "off": không có nhạc, còn lại là mã bản nhạc trong kho. Khách luôn phải bấm mới nghe. */
  music: z.string().regex(/^[a-z0-9-]{1,60}$/).default("auto"),
  effects: z.boolean().default(true),
  /** Màn mở thiệp; chỉ hiện khi `effects` cũng bật. */
  opening: z.boolean().default(true),
  /** Hỏi tên khách ở màn mở thiệp của link chung. */
  askName: z.boolean().default(false),
  hidden: z.array(z.enum(["families", "schedule", "rsvp", "story", "photos", "wishes", "gifts"])).max(7),
});

const storedPhotoSchema = photoSchema.pick({ id: true, width: true, height: true }).extend({ key: z.uuid() });

/** Nội dung lưu trên máy chủ: ảnh chỉ còn mã, địa chỉ được ghép khi đọc để sau này đổi nơi lưu ảnh dễ dàng. */
export const publishedContentSchema = weddingContentSchema.extend({
  coverPhoto: coverPhotoSchema.pick({ id: true, width: true, height: true, focus: true }).extend({ key: z.uuid() }).nullable().default(null),
  photos: z.array(storedPhotoSchema).max(MAX_PHOTOS),
  gifts: z.array(giftSchema.extend({ qr: storedPhotoSchema.nullable().default(null) })).max(MAX_GIFTS),
});

export type WeddingContent = z.infer<typeof weddingContentSchema>;
export type PublishedContent = z.infer<typeof publishedContentSchema>;
export type Person = WeddingContent["groom"];
export type WeddingEvent = WeddingContent["events"][number];
export type ScheduleItem = WeddingEvent["schedule"][number];
export type StoryItem = WeddingContent["story"][number];
export type Photo = WeddingContent["photos"][number];
export type CoverPhoto = NonNullable<WeddingContent["coverPhoto"]>;
export type Gift = WeddingContent["gifts"][number];
export type SectionKey = keyof typeof sectionNames;
