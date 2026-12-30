import type { Photo, StoryItem, WeddingContent, WeddingEvent } from "./wedding-view";

// Lịch trình, câu chuyện và ảnh album mẫu, có ở trang xem thử và trong bản nháp mới. Trình sửa nhắc khi chúng còn sót lại (`isDemoStory`, `isDemoSchedule`, `isDemoPhoto`).
// Không bao giờ thêm số tài khoản mẫu vào đây: khách có thể chuyển tiền nhầm.

const demoStory: StoryItem[] = [
  { id: "gap", when: "Tháng 9, 2021", title: "Lần đầu gặp nhau", text: "Trong một quán cà phê nhỏ, cả hai cùng với tay lấy một cuốn sách." },
  { id: "ban", when: "Tháng 12, 2021", title: "Thành bạn thân", text: "Những buổi học nhóm kéo dài, và tin nhắn chúc ngủ ngon mỗi tối." },
  { id: "yeu", when: "Mùa xuân 2022", title: "Bắt đầu hẹn hò", text: "Chuyến xe đầu tiên ra biển, và lời tỏ tình lúc bình minh." },
  { id: "ra-mat", when: "Tết 2025", title: "Ra mắt hai gia đình", text: "Bữa cơm đầu năm, hai bên gặp nhau và nói chuyện như đã quen từ lâu." },
  { id: "cau-hon", when: "Tháng 12, 2026", title: "Lời cầu hôn", text: "Một buổi tối bình thường, một chiếc nhẫn, và cái gật đầu." },
];

/** Chỉ hiện ở trang xem thử mẫu, không bao giờ vào bản nháp hay thiệp thật. */
export const demoWishes = [
  { id: "mau-1", author: "Cô Hạnh", message: "Chúc hai cháu trăm năm hạnh phúc, sớm có tin vui cho ông bà!" },
  { id: "mau-2", author: "Nhóm bạn đại học", message: "Cuối cùng cũng chờ được ngày này. Hẹn gặp ở tiệc cưới nhé!" },
];

const steps: Record<string, [string, string][]> = {
  "vu-quy": [["08:30", "Đón họ nhà trai"], ["09:00", "Làm lễ gia tiên"], ["10:00", "Rước dâu"]],
  "thanh-hon": [["10:00", "Đón dâu về nhà trai"], ["10:30", "Lễ gia tiên và trao nhẫn"], ["11:00", "Hai họ chụp ảnh kỷ niệm"], ["11:30", "Dùng cơm thân mật"]],
  tiec: [["17:30", "Đón khách và chụp ảnh"], ["18:15", "Nghi thức thành hôn"], ["18:45", "Khai tiệc"], ["20:00", "Văn nghệ"]],
};

const withDemoSchedule = (events: WeddingEvent[]): WeddingEvent[] =>
  events.map((e) => ({ ...e, schedule: (steps[e.id] ?? []).map(([time, title], i) => ({ id: `${e.id}-${i}`, time, title })) }));

const PHOTO_ID = "anh-mau-";
const demoPhoto = (templateId: string, id: string): Photo => ({ id, src: `/anh-mau/${templateId}-${id.slice(PHOTO_ID.length)}.svg`, width: 1280, height: 1600 });

/** Ba tranh mẫu cho album, vẽ theo phong cách của mẫu (`scripts/draw-sample-photos.py`). */
export const demoPhotos = (templateId: string) => [1, 2, 3].map((i) => demoPhoto(templateId, PHOTO_ID + i));

/** Nhận theo mã, vì sau khi xuất bản ảnh có địa chỉ mới nhưng mã vẫn giữ. */
export const isDemoPhoto = ({ id }: { id: string }) => id.startsWith(PHOTO_ID);

/** Đổi mẫu thì ảnh mẫu đổi theo; ảnh của người dùng giữ nguyên. */
export const matchDemoPhotos = (photos: Photo[], templateId: string) => photos.map((p) => (isDemoPhoto(p) ? demoPhoto(templateId, p.id) : p));

/** Thêm lịch trình, chuyện tình yêu và ảnh mẫu, để thấy đủ các phần của mẫu. */
export const withDemo = (content: WeddingContent, templateId: string): WeddingContent => ({ ...content, events: withDemoSchedule(content.events), story: structuredClone(demoStory), photos: demoPhotos(templateId) });

/** Mốc chưa sửa chữ nào. */
export const isDemoStory = (item: StoryItem) => demoStory.some((d) => d.when === item.when && d.title === item.title && d.text === item.text);

/** Cả lịch trình của lễ còn y nguyên như mẫu. */
export const isDemoSchedule = ({ id, schedule }: WeddingEvent) => {
  const demo = Object.hasOwn(steps, id) ? steps[id]! : [];
  return demo.length > 0 && schedule.length === demo.length && demo.every(([time, title], i) => schedule[i]!.time === time && schedule[i]!.title === title);
};
