import { z } from "zod";

/** Đường dẫn của hệ thống, kể cả trang sẽ có sau này. Thiệp nằm ở gốc nên không được trùng. */
const RESERVED = new Set([
  "admin", "api", "app", "assets", "auth", "bang-gia", "blog", "cai-dat", "cap-doi", "chinh-sach-bao-mat", "cong-dong", "dai-ly", "dang-ky", "dang-nhap", "dang-xuat",
  "dieu-khoan", "ho-tro", "khach-moi", "lien-he", "login", "logout", "mau-thiep", "nang-cap", "nhac", "nhan-thiep", "quan-ly", "quan-ly-thiep", "quan-tri", "robots", "sitemap", "static", "studio",
  "tai-khoan", "tao-thiep", "thanh-toan", "thiep", "thiep-cuoi", "tong-quan", "tro-giup", "wedora", "www",
]);

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Đường link cần ít nhất 3 ký tự.")
  .max(60, "Đường link dài quá 60 ký tự. Hãy rút ngắn lại.")
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Đường link chỉ gồm chữ không dấu, số và dấu gạch ngang ở giữa.")
  .refine((s) => !RESERVED.has(s), "Wedora đang dùng đường link này. Hãy chọn đường link khác.");

const plain = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 24);

/** minhanh-quochuy, hoặc minhanh-quochuy-1710 khi cần phân biệt với cặp đôi khác. */
export function suggestSlug(bride: string, groom: string, date = "") {
  const [, month, day] = date.split("-");
  const slug = [plain(bride), plain(groom), day && month ? `${day}${month}` : ""].filter(Boolean).join("-");
  return slugSchema.safeParse(slug).success ? slug : "";
}
