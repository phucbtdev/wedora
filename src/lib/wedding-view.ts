import type { WeddingContent, WeddingEvent } from "./wedding";

// Phần không cần Zod, tách riêng để trang chủ, kho mẫu và mẫu thiệp không phải tải Zod về trình duyệt.
export type { CoverPhoto, Gift, Person, Photo, SectionKey, StoryItem, WeddingContent, WeddingEvent } from "./wedding";

export const eventHosts = { groom: "Nhà trai", bride: "Nhà gái", both: "Chung" } as const;
export const sectionNames = { families: "Gia đình hai bên", rsvp: "Xác nhận tham dự", story: "Câu chuyện", photos: "Album", gifts: "Mừng cưới" } as const;
export const MAX_PHOTOS = 10;
export const MAX_EVENTS = 6;
export const MAX_STORY = 20;
export const MAX_GIFTS = 4;

/** Tên trên bìa; có chữ thay thế để bìa không bị trống khi đang gõ. */
export const coverNames = (c: WeddingContent): [string, string] => [c.groom.displayName.trim() || "Chú rể", c.bride.displayName.trim() || "Cô dâu"];

/** Xếp theo thời gian; lễ chưa có ngày nằm cuối. */
export const sortedEvents = (events: WeddingEvent[]) =>
  [...events].sort((a, b) => `${a.date || "9999"}T${a.time || "99"}`.localeCompare(`${b.date || "9999"}T${b.time || "99"}`));
