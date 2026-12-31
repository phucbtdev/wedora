/** Nhóm phong cách, để tìm mẫu nhanh khi kho có nhiều mẫu. Thứ tự ở đây là thứ tự trên giao diện. */
export const templateStyles = {
  traditional: "Truyền thống",
  gentle: "Nhẹ nhàng",
  elegant: "Sang trọng",
  vibrant: "Rực rỡ",
} as const;
export type TemplateStyle = keyof typeof templateStyles;
