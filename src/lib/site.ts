/** Thông tin liên hệ. Để null khi chưa có; trang web sẽ tự ẩn dòng đó. Số Zalo viết liền, ví dụ "09xxxxxxxx", và hiện công khai. */
export const site: { name: string; email: string | null; zalo: string | null } = {
  name: "Wedora",
  email: null,
  zalo: "0796873908",
};

export const zaloLink = site.zalo && `https://zalo.me/${site.zalo}`;
