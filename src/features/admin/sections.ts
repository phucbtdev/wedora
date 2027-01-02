import { Gem, LayoutDashboard, LayoutTemplate, Users, type LucideIcon } from "lucide-react";

type Section = { label: string; icon: LucideIcon; pages: { href: string; label: string }[] };

/** Menu quản trị: bốn mục, vừa thanh tab ở màn hình 360px. Trang cùng việc nằm chung một mục và chuyển bằng thanh chọn ở đầu trang. */
export const sections: Section[] = [
  { label: "Tổng quan", icon: LayoutDashboard, pages: [{ href: "/quan-tri", label: "Tổng quan" }] },
  { label: "Khách hàng", icon: Users, pages: [{ href: "/quan-tri/dam-cuoi", label: "Đám cưới" }, { href: "/quan-tri/tai-khoan", label: "Tài khoản" }, { href: "/quan-tri/studio", label: "Studio" }] },
  { label: "Gói", icon: Gem, pages: [{ href: "/quan-tri/goi", label: "Đơn" }, { href: "/quan-tri/goi/cac-goi", label: "Các gói" }, { href: "/quan-tri/goi/nhan-tien", label: "Nhận tiền" }] },
  { label: "Kho mẫu", icon: LayoutTemplate, pages: [{ href: "/quan-tri/mau-thiep", label: "Mẫu thiệp" }, { href: "/quan-tri/nhac", label: "Nhạc" }] },
];

export const sectionOf = (path: string) => sections.find((s) => s.pages.some((p) => p.href === path)) ?? sections[0]!;
