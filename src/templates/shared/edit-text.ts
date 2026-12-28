import type { ReactNode } from "react";

/** Một chỗ chữ trên thiệp mà người dùng sửa được. */
export type TextTarget =
  | { item: "invitation" }
  | { item: "groom" | "bride"; field: "displayName" | "fullName" | "father" | "mother" | "hometown" | "rank" }
  | { item: "events"; id: string; field: "name" | "venue" | "address" }
  | { item: "story"; id: string; field: "when" | "title" | "text" }
  | { item: "gifts"; id: string; field: "owner" | "bank" | "account" };

/** Ngày hoặc giờ trên thiệp: hiện dạng đã trình bày, bấm vào thì chọn chứ không gõ. */
export type DateTarget = { item: "weddingDate" } | { item: "events"; id: string; field: "date" | "time" };

/**
 * Trình sửa đưa vào để biến chữ thành ô sửa được. Thiệp của khách không truyền,
 * nên mẫu chỉ hiện chữ thường và khách không phải tải phần sửa.
 */
export type EditText = (target: TextTarget | DateTarget, value: string) => ReactNode;

export const plainText: EditText = (_, value) => value;
