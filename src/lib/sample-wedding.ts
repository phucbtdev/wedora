import type { WeddingContent } from "./wedding";

/**
 * Đám cưới giả, dùng để minh hoạ mẫu thiệp và làm điểm bắt đầu cho bản nháp mới.
 * Không có lịch trình, câu chuyện, ảnh hay số tài khoản giả, để chúng không lọt vào thiệp thật.
 */
export const sampleWedding: WeddingContent = {
  groom: { displayName: "Quốc Huy", fullName: "Trần Quốc Huy", rank: "Trưởng nam", father: "Ông Trần Văn Bình", mother: "Bà Lê Thị Hoa", hometown: "Đà Nẵng" },
  bride: { displayName: "Minh Anh", fullName: "Nguyễn Minh Anh", rank: "Út nữ", father: "Ông Nguyễn Hữu Phúc", mother: "Bà Phạm Thu Hà", hometown: "Hội An" },
  firstFamily: "groom",
  date: "2027-10-17",
  invitation: "Trân trọng kính mời bạn cùng gia đình đến chung vui trong ngày cưới của hai chúng tôi. Sự hiện diện của bạn là niềm vinh hạnh cho cả hai gia đình.",
  events: [
    { id: "vu-quy", name: "Lễ vu quy", host: "bride", date: "2027-10-16", time: "09:00", venue: "Tư gia nhà gái", address: "Phường Minh An, Hội An", schedule: [] },
    { id: "thanh-hon", name: "Lễ thành hôn", host: "groom", date: "2027-10-17", time: "10:00", venue: "Tư gia nhà trai", address: "Quận Hải Châu, Đà Nẵng", schedule: [] },
    { id: "tiec", name: "Tiệc cưới", host: "both", date: "2027-10-17", time: "18:00", venue: "Trung tâm tiệc cưới Bên Sông", address: "Quận Hải Châu, Đà Nẵng", schedule: [] },
  ],
  story: [],
  coverPhoto: null,
  music: "auto",
  effects: true,
  photos: [],
  gifts: [],
  rsvp: { deadline: "" },
  hidden: [],
};
