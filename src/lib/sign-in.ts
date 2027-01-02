/** Bước xuất bản trong trình sửa, mở lại khi người dùng phải dừng giữa chừng để đăng nhập. */
export const PUBLISH_STEP = "/tao-thiep?xuat-ban=1";
const HOME = "/dang-nhap";
const allowed = [HOME, PUBLISH_STEP, "/khach-moi", "/quan-ly-thiep", "/nang-cap", "/nang-cap?goi=tron-ven", "/nang-cap?goi=lam-ho", "/studio", "/quan-tri", "/quan-tri/studio", "/quan-tri/dam-cuoi", "/quan-tri/tai-khoan", "/quan-tri/mau-thiep", "/quan-tri/nhac", "/quan-tri/goi", "/quan-tri/goi/cac-goi", "/quan-tri/goi/nhan-tien"];

/** Nơi về sau khi đăng nhập. Chỉ nhận đúng các trang trong danh sách và link nhận thiệp từ studio, để link đăng nhập không bị lợi dụng dẫn sang trang khác. */
export const returnPath = (value: unknown): string => allowed.find((path) => path === value) ?? (typeof value === "string" && /^\/nhan-thiep\/[A-Za-z0-9_-]{24}$/.test(value) ? value : HOME);

/** Địa chỉ trang đăng nhập, nhớ nơi cần quay lại. */
export const signInHref = (next: unknown, problem?: "1" | "khoa") => {
  const params = new URLSearchParams();
  if (problem) params.set("loi", problem);
  if (returnPath(next) !== HOME) params.set("tiep", returnPath(next));
  return params.size > 0 ? `${HOME}?${params}` : HOME;
};
