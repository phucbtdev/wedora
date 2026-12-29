import type { StoryItem, WeddingEvent } from "./wedding-view";

// Chỉ dùng ở trang xem thử mẫu, để khách thấy đủ các phần. Không bao giờ chép vào bản nháp của người dùng.

export const demoStory: StoryItem[] = [
  { id: "gap", when: "Tháng 9, 2021", title: "Lần đầu gặp nhau", text: "Trong một quán cà phê nhỏ, cả hai cùng với tay lấy một cuốn sách." },
  { id: "ban", when: "Tháng 12, 2021", title: "Thành bạn thân", text: "Những buổi học nhóm kéo dài, và tin nhắn chúc ngủ ngon mỗi tối." },
  { id: "yeu", when: "Mùa xuân 2022", title: "Bắt đầu hẹn hò", text: "Chuyến xe đầu tiên ra biển, và lời tỏ tình lúc bình minh." },
  { id: "ra-mat", when: "Tết 2025", title: "Ra mắt hai gia đình", text: "Bữa cơm đầu năm, hai bên gặp nhau và nói chuyện như đã quen từ lâu." },
  { id: "cau-hon", when: "Tháng 12, 2026", title: "Lời cầu hôn", text: "Một buổi tối bình thường, một chiếc nhẫn, và cái gật đầu." },
];

const steps: Record<string, [string, string][]> = {
  "vu-quy": [["08:30", "Đón họ nhà trai"], ["09:00", "Làm lễ gia tiên"], ["10:00", "Rước dâu"]],
  "thanh-hon": [["10:00", "Đón dâu về nhà trai"], ["10:30", "Lễ gia tiên và trao nhẫn"], ["11:00", "Hai họ chụp ảnh kỷ niệm"], ["11:30", "Dùng cơm thân mật"]],
  tiec: [["17:30", "Đón khách và chụp ảnh"], ["18:15", "Nghi thức thành hôn"], ["18:45", "Khai tiệc"], ["20:00", "Văn nghệ"]],
};

export const withDemoSchedule = (events: WeddingEvent[]): WeddingEvent[] =>
  events.map((e) => ({ ...e, schedule: (steps[e.id] ?? []).map(([time, title], i) => ({ id: `${e.id}-${i}`, time, title })) }));
