import type { TemplateTheme } from "../shared/theme";

export const songBienTheme: TemplateTheme = {
  page: "bg-[#0E4A5A] text-[#E9F7F4]",
  alt: "bg-[#FBEFD9] text-[#0E4A5A]",
  // Phông viết tay có chữ thường rất thấp, nên phóng lên để người lớn tuổi đọc rõ.
  heading: "font-dancing font-bold [font-size-adjust:0.42]",
  accent: "text-[#FFC7A8]",
  altAccent: "text-[#A83E27]",
  line: "border-[#3E979F]",
  timeline: { layout: "path", line: "border-[#5DB0B5]" },
  opening: { text: "pt-[50vh] text-white", button: "bg-[#FFC7A8] text-[#0E4A5A]" },
  badge: { bride: "bg-[#FFC7A8] text-[#0E4A5A]", groom: "bg-[#0A3340] text-[#E9F7F4]", both: "bg-[#FFE3A3] text-[#0E4A5A]" },
};
