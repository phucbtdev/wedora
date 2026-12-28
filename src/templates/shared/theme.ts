import type { WeddingContent, WeddingEvent } from "@/lib/wedding";

export type CoverProps = {
  content: WeddingContent;
  /** Tải ảnh nền ngay khi bìa nằm ở màn hình đầu; mặc định là đợi đến khi sắp cuộn tới */
  eager?: boolean;
};

/** Lớp Tailwind của một mẫu. Hai dải màu xen kẽ nhau từ trên xuống dưới thiệp. */
export type TemplateTheme = {
  page: string;
  alt: string;
  heading: string;
  /** Màu nhấn trên dải `page` và trên dải `alt` */
  accent: string;
  altAccent: string;
  line: string;
  badge: Record<WeddingEvent["host"], string>;
};
