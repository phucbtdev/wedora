import type { WeddingContent } from "./wedding";

/** Đám cưới giả, dùng để minh hoạ mẫu thiệp. */
export const sampleWedding: WeddingContent = {
  groomName: "Quốc Huy",
  brideName: "Minh Anh",
  date: "2027-10-17",
  events: [
    { id: "vu-quy", name: "Lễ vu quy", host: "bride", date: "2027-10-16", time: "09:00", venue: "Tư gia nhà gái", address: "Phường Minh An, Hội An" },
    { id: "thanh-hon", name: "Lễ thành hôn", host: "groom", date: "2027-10-17", time: "10:00", venue: "Tư gia nhà trai", address: "Quận Hải Châu, Đà Nẵng" },
    { id: "tiec", name: "Tiệc cưới", host: "both", date: "2027-10-17", time: "18:00", venue: "Trung tâm tiệc cưới Bên Sông", address: "Quận Hải Châu, Đà Nẵng" },
  ],
};
