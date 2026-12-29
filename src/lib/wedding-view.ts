import type { MusicTrack, ScheduleItem, WeddingContent, WeddingEvent } from "./wedding";

// Phần không cần Zod, tách riêng để trang chủ, kho mẫu và mẫu thiệp không phải tải Zod về trình duyệt.
export type { CoverPhoto, Gift, MusicChoice, MusicTrack, Person, Photo, ScheduleItem, SectionKey, StoryItem, WeddingContent, WeddingEvent } from "./wedding";

export const eventHosts = { groom: "Nhà trai", bride: "Nhà gái", both: "Chung" } as const;
export const sectionNames = { families: "Gia đình hai bên", schedule: "Lịch trình", rsvp: "Xác nhận tham dự", story: "Chuyện tình yêu", photos: "Album", gifts: "Mừng cưới" } as const;
/** File nằm ở `public/nhac`, soạn bằng `scripts/compose-music.py`. */
export const musicTracks: Record<MusicTrack, { name: string; note: string }> = {
  "tram-nam": { name: "Trăm năm", note: "Đàn gảy và sáo, âm hưởng Á Đông" },
  "dem-tiec": { name: "Đêm tiệc", note: "Piano chậm, ấm" },
  "nang-som": { name: "Nắng sớm", note: "Guitar và chuông, tươi sáng" },
};
export const MAX_PHOTOS = 10;
export const MAX_EVENTS = 6;
export const MAX_SCHEDULE = 10;
export const MAX_STORY = 20;
export const MAX_GIFTS = 4;

/** Tên trên bìa; có chữ thay thế để bìa không bị trống khi đang gõ. */
export const coverNames = (c: WeddingContent): [string, string] => [c.groom.displayName.trim() || "Chú rể", c.bride.displayName.trim() || "Cô dâu"];

/** Mọi ảnh cặp đôi tải lên: bìa, album, mã QR. Ảnh nào thiếu ở đây sẽ không được tải lên và bị dọn khỏi máy chủ. */
export const allPhotos = <P>(c: { coverPhoto: P | null; photos: P[]; gifts: { qr: P | null }[] }): P[] => [c.coverPhoto, ...c.photos, ...c.gifts.map((g) => g.qr)].filter((p) => p !== null);

/** Xếp theo thời gian; lễ chưa có ngày nằm cuối. */
export const sortedEvents = (events: WeddingEvent[]) =>
  [...events].sort((a, b) => `${a.date || "9999"}T${a.time || "99"}`.localeCompare(`${b.date || "9999"}T${b.time || "99"}`));

/** Mốc chưa có giờ nằm cuối. `order` giữ nguyên chỗ trong lúc bộ chọn giờ đang mở. */
export const sortedSchedule = (items: ScheduleItem[], order?: string[]) =>
  [...items].sort((a, b) => (order ? order.indexOf(a.id) - order.indexOf(b.id) : (a.time || "99").localeCompare(b.time || "99")));
