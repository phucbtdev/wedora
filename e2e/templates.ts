import { expect, type Page } from "@playwright/test";

/** Mọi mẫu thiệp. Test quan trọng chạy qua đủ các mẫu; thêm mẫu mới thì thêm vào đây. */
export const templateList = [
  { id: "song-hy", name: "Song Hỷ", effect: "confetti" },
  { id: "ruou-vang", name: "Rượu Vang", effect: "glow" },
  { id: "vuon-som", name: "Vườn Sớm", effect: "butterflies" },
  { id: "song-bien", name: "Sóng Biển", effect: "bubbles" },
  { id: "giay-trang", name: "Giấy Trắng", effect: "leaves" },
  { id: "cung-dien", name: "Cung Điện", effect: "feathers" },
  { id: "dem-paris", name: "Đêm Paris", effect: "fireworks" },
  { id: "ngoc-trai", name: "Ngọc Trai", effect: "petals" },
  { id: "cam-tu-cau", name: "Cẩm Tú Cầu", effect: "florets" },
  { id: "anh-dao", name: "Anh Đào", effect: "sakura" },
  { id: "thien-nga", name: "Thiên Nga", effect: "foil" },
  { id: "trau-cau", name: "Trầu Cau", effect: "birds" },
  { id: "tu-dang", name: "Tử Đằng", effect: "seeds" },
  { id: "ho-diep", name: "Hồ Điệp", effect: "crystals" },
  { id: "phuong-hoang", name: "Phượng Hoàng", effect: "sparkles" },
  { id: "moc-lan", name: "Mộc Lan", effect: "rings" },
  { id: "phung-vu", name: "Phụng Vũ", effect: "swirls" },
  { id: "minh-chau", name: "Minh Châu", effect: "pearls" },
  { id: "doi-xanh", name: "Đồi Xanh", effect: "clovers" },
  { id: "long-phung", name: "Long Phụng", effect: "lanterns" },
  { id: "luc-bao", name: "Lục Bảo", effect: "orchids" },
  { id: "bach-kim", name: "Bạch Kim", effect: "arcs" },
];
export const templateIds = templateList.map((t) => t.id);
export const templateNames = templateList.map((t) => t.name);

/** Thẻ "Mẫu đang dùng" ở đầu trình sửa. */
export const currentTemplate = (page: Page) => page.getByRole("region", { name: "Mẫu đang dùng" }).getByRole("heading");

/** Mở tấm chọn mẫu từ form, hoặc từ tên mẫu trên bản xem trước khi điện thoại đang ở tab Xem; bấm một mẫu thì tấm tự đóng. */
export async function pickTemplate(page: Page, name: string) {
  const inForm = page.getByRole("button", { name: "Đổi mẫu", exact: true });
  const fromForm = await inForm.isVisible();
  const onPreview = page.getByRole("group", { name: "Lật mẫu" }).getByRole("button", { name: /xem tất cả mẫu/ });
  await (fromForm ? inForm : onPreview).click();
  await page.getByRole("dialog", { name: "Chọn mẫu thiệp" }).getByRole("button", { name: new RegExp(`^${name},`) }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(fromForm ? currentTemplate(page) : onPreview).toContainText(name);
}
