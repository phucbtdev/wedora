/** Mọi mẫu thiệp. Test quan trọng chạy qua đủ các mẫu; thêm mẫu mới thì thêm vào đây. */
export const templateList = [
  { id: "song-hy", name: "Song Hỷ", effect: "confetti" },
  { id: "ruou-vang", name: "Rượu Vang", effect: "glow" },
  { id: "vuon-som", name: "Vườn Sớm", effect: "petals" },
  { id: "gach-bong", name: "Gạch Bông", effect: "petals" },
  { id: "song-bien", name: "Sóng Biển", effect: "bubbles" },
  { id: "giay-trang", name: "Giấy Trắng", effect: "petals" },
];
export const templateIds = templateList.map((t) => t.id);
export const templateNames = templateList.map((t) => t.name);
