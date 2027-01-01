import type { ReactNode } from "react";
import type { Photo } from "@/lib/wedding-view";

/** Một chỗ chữ trên thiệp mà người dùng sửa được. */
export type TextTarget =
  | { item: "invitation" }
  | { item: "groom" | "bride"; field: "displayName" | "fullName" | "father" | "mother" | "hometown" | "rank" }
  | { item: "events"; id: string; field: "name" | "venue" | "address" }
  | { item: "schedule"; eventId: string; id: string; field: "title" }
  | { item: "story"; id: string; field: "when" | "title" | "text" }
  | { item: "gifts"; id: string; field: "owner" | "bank" | "account" };

/** Ngày hoặc giờ trên thiệp: hiện dạng đã trình bày, bấm vào thì chọn chứ không gõ. */
export type DateTarget = { item: "weddingDate" } | { item: "events"; id: string; field: "date" | "time" } | { item: "schedule"; eventId: string; id: string; field: "time" };

/**
 * Trình sửa đưa vào để biến chữ thành ô sửa được. Thiệp của khách không truyền,
 * nên mẫu chỉ hiện chữ thường và khách không phải tải phần sửa.
 */
export type EditText = (target: TextTarget | DateTarget, value: string) => ReactNode;

/** Nút sửa ảnh cưới do trình sửa đưa vào: `photo` phủ lên từng ảnh, `add` nằm ở chỗ album. */
export type AlbumEdit = { photo: (photo: Photo, index: number) => ReactNode; add: ReactNode };

export const plainText: EditText = (_, value) => value;
