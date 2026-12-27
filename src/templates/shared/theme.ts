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
  badge: Record<WeddingEvent["host"], string>;
};
