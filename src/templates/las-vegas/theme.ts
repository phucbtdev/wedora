import type { TemplateTheme } from "../shared/theme";

/** Quầng sáng của đèn neon, lấy theo màu chữ của khối. */
const glow = "shadow-[0_0_18px_currentColor,inset_0_0_14px_currentColor]";

/** Đại lộ neon về đêm: khung đèn hồng và xanh, chữ biển hiệu, sao thập niên 1950. */
export const lasVegasTheme: TemplateTheme = {
  page: "bg-[#1C0B3A] text-[#F8EEFF]",
  alt: "bg-[#7E0F5E] text-white",
  heading: "font-pacifico",
  title: "text-center text-[34px] leading-[1.5] [text-shadow:0_0_18px_currentColor]",
  accent: "text-[#FF8AC6]",
  altAccent: "text-[#8FF3FF]",
  line: "border-[#4FE8FF]",
  button: "rounded-full border-2",
  edge: {
    svg: '<path d="M0 30L34 2V18L68 0V30Z"/>',
    width: 68, height: 30, trim: "#4FE8FF", fill: { page: "#1C0B3A", alt: "#7E0F5E" },
  },
  pattern: {
    svg: '<path d="M50 6L53 42L84 24L58 48L98 50L58 53L84 78L53 58L50 94L47 58L16 78L42 53L2 50L42 48L16 24L47 42ZM130 86L132 104L148 95L135 107L154 110L135 113L148 125L132 116L130 134L128 116L112 125L125 113L106 110L125 107L112 95L128 104Z"/>',
    width: 160, height: 140, page: "#B58CFF1f", alt: "#FFD84F1f",
  },
  reveal: "skew",
  families: {
    grid: "grid grid-cols-2 gap-4",
    card: "rounded-[28px] border-[3px] border-[#4FE8FF] bg-[#1C0B3A] px-3 py-7 text-center text-white shadow-[0_0_20px_#4FE8FF] even:border-[#FF4FA8] even:shadow-[0_0_20px_#FF4FA8]",
    side: "text-[21px] text-[#FFD84F]",
    name: "text-[23px] !leading-[1.45] text-[#8FF3FF]",
  },
  events: {
    list: "flex flex-col gap-10",
    card: `rounded-[36px_36px_36px_0] border-4 border-current bg-[#2A1158] px-5 pt-6 pb-7 ${glow} odd:text-[#FF4FA8] even:text-[#4FE8FF] *:text-[#F8EEFF]`,
    head: "flex flex-col items-start gap-2",
    name: "text-[27px] !leading-[1.45] text-[#FFD84F]",
    when: "my-3 flex flex-row-reverse items-center justify-between gap-3 rounded-2xl bg-[#1C0B3A] px-4 py-4",
    time: "text-[34px] text-[#8FF3FF] [text-shadow:0_0_14px_#4FE8FF]",
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 gap-5 px-5",
    item: `rounded-3xl border-4 border-current p-1 ${glow} even:text-[#4FE8FF] odd:text-[#FFD84F]`,
    wide: `col-span-2 rounded-3xl border-4 border-current p-1.5 text-[#FF4FA8] ${glow}`,
    image: "aspect-[4/5] rounded-2xl",
    wideImage: "max-h-[600px] rounded-2xl",
  },
  schedule: "rounded-[28px] border-2 border-[#B58CFF] bg-[#1C0B3A] px-3 py-6 shadow-[0_0_14px_#B58CFF]",
  timeline: { layout: "signs", line: "border-[#FFD84F]" },
  opening: { text: "pt-[48vh] text-white", button: "bg-[#FFD84F] text-[#1C0B3A]" },
  badge: { bride: "bg-[#FF8AC6] text-[#1C0B3A]", groom: "bg-[#4FE8FF] text-[#1C0B3A]", both: "bg-[#FFD84F] text-[#1C0B3A]" },
};
