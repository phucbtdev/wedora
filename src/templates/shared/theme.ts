import type { WeddingEvent } from "@/lib/wedding";

/** Lớp Tailwind của một mẫu. Hai dải màu xen kẽ nhau từ trên xuống dưới thiệp. */
export type TemplateTheme = {
  page: string;
  alt: string;
  heading: string;
  /** Màu nhấn trên dải `page` và trên dải `alt` */
  accent: string;
  altAccent: string;
  line: string;
  /** Dòng thời gian: cách bày chuyện tình yêu, và màu, kiểu của đường nối */
  timeline: { layout: "line" | "center" | "path"; line: string };
  /** Nút gửi. Không ghi thì nút lấy màu của dải nền kia; cần ghi khi hai dải quá giống nhau. */
  submit?: string;
  /** Chữ và nút ở màn mở thiệp */
  opening: { text: string; button: string };
  badge: Record<WeddingEvent["host"], string>;
};
