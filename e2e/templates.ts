/** Mọi mẫu thiệp. Test quan trọng chạy qua đủ các mẫu; thêm mẫu mới thì thêm vào đây. */
export const templateList = [
  { id: "song-hy", name: "Song Hỷ", effect: "confetti" },
  { id: "ruou-vang", name: "Rượu Vang", effect: "glow" },
  { id: "vuon-som", name: "Vườn Sớm", effect: "butterflies" },
  { id: "gach-bong", name: "Gạch Bông", effect: "flowers" },
  { id: "song-bien", name: "Sóng Biển", effect: "bubbles" },
  { id: "giay-trang", name: "Giấy Trắng", effect: "leaves" },
  { id: "cung-dien", name: "Cung Điện", effect: "feathers" },
  { id: "kinh-mau", name: "Kính Màu", effect: "glass" },
  { id: "dem-paris", name: "Đêm Paris", effect: "fireworks" },
  { id: "hollywood", name: "Hollywood", effect: "stars" },
  { id: "las-vegas", name: "Las Vegas", effect: "suits" },
  { id: "miami", name: "Miami", effect: "balloons" },
];
export const templateIds = templateList.map((t) => t.id);
export const templateNames = templateList.map((t) => t.name);
