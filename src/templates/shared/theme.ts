import type { WeddingEvent } from "@/lib/wedding";

/** Họa tiết lặp lại, dùng làm khuôn cắt màu nên hình chỉ cần vẽ màu đen. */
export type Motif = { svg: string; width: number; height: number };

/**
 * Diện mạo của một mẫu: lớp Tailwind và họa tiết. Hai dải màu `page` và `alt` xen kẽ nhau từ trên xuống dưới thiệp.
 * Mỗi mẫu phải có cách bày riêng ở mọi mục bên dưới, để hai mẫu không chỉ khác nhau về màu.
 */
export type TemplateTheme = {
  page: string;
  alt: string;
  heading: string;
  /** Tiêu đề mỗi phần: cỡ chữ và canh lề */
  title: string;
  /** Màu nhấn trên dải `page` và trên dải `alt` */
  accent: string;
  altAccent: string;
  line: string;
  /** Dáng nút phụ trên thiệp */
  button: string;
  /** Màu nút gửi. Bỏ trống thì lấy màu của dải kia; mẫu có hai dải gần màu nhau phải đặt, để nút không chìm. */
  submit?: string;
  /** Đường nối giữa hai dải: mép cắt theo hình, có thêm viền màu `trim`. `fill` là mã màu của hai dải. */
  edge: Motif & { trim: string; /** Bề dày viền, mặc định 7px */ rim?: number; fill: { page: string; alt: string }; /** Trôi ngang như sóng */ drift?: boolean; /** Hình nằm giữa bề ngang, cho mép nối chỉ có một hình */ centered?: boolean };
  /** Họa tiết chìm sau mỗi dải */
  pattern: Motif & { page: string; alt: string };
  /** Cách phần nội dung trượt vào khi cuộn tới, định nghĩa trong `motion.css` */
  reveal: "rise" | "sides" | "sway" | "tilt" | "slide" | "bow" | "drop" | "bloom" | "unroll" | "drift" | "press" | "hinge" | "lean" | "stretch" | "swell" | "arc" | "soar" | "open" | "putt" | "coil" | "facet" | "tide";
  families: { grid: string; card: string; side: string; name: string };
  events: { list: string; card: string; head: string; name: string; when: string; time: string; place: string };
  album: { grid: string; item: string; wide: string; image: string; wideImage: string };
  schedule: string;
  /** Dòng thời gian: cách bày chuyện tình yêu, và màu, kiểu của đường nối */
  timeline: { layout: "line" | "center" | "path" | "cards" | "index" | "medallions" | "stairs" | "pearls" | "ribbon" | "moons" | "chapters" | "tags" | "folds" | "stem" | "braid" | "rings" | "plumes" | "growth" | "shots" | "spine" | "facets" | "discs"; line: string };
  /** Chữ và nút ở màn mở thiệp */
  opening: { text: string; button: string };
  badge: Record<WeddingEvent["host"], string>;
};
