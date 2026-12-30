import type { TemplateTheme } from "../shared/theme";

/** Tạp chí: đen trắng và đất nung, chữ rất lớn, số thứ tự, mép giấy xé. */
export const giayTrangTheme: TemplateTheme = {
  page: "bg-[#FAF7F2] text-[#2B2826]",
  alt: "bg-[#2B2826] text-[#FAF7F2]",
  heading: "font-playfair",
  title: "border-t-4 border-current pt-4 text-left text-[46px] leading-[1.02]",
  accent: "text-[#A84E2C]",
  altAccent: "text-[#EBB79D]",
  line: "border-[#C9BFB1]",
  button: "rounded-none",
  edge: {
    svg: '<path d="M0 22V9L9 12L17 5L28 10L37 3L49 9L58 6L70 13L81 4L92 8L104 2L113 10L126 6L138 12L149 5L160 9V22Z"/>',
    width: 160, height: 22, trim: "#C96F4A", fill: { page: "#FAF7F2", alt: "#2B2826" },
  },
  pattern: {
    svg: '<g fill="none" stroke="#000" stroke-width="1.6"><path d="M150 330C110 260 120 170 180 90"/><path d="M128 250C90 246 66 220 62 184C98 186 122 210 128 250ZM130 200C160 190 178 164 176 130C146 138 128 164 130 200ZM146 150C118 134 106 106 114 74C142 88 154 116 146 150ZM138 290C172 284 194 260 196 226C162 230 140 254 138 290Z"/></g>',
    width: 300, height: 380, page: "#C96F4A33", alt: "#FAF7F21a",
  },
  reveal: "slide",
  families: {
    grid: "flex flex-col",
    card: "border-t border-[#FAF7F2]/40 py-6 first:border-t-0",
    side: "text-[20px] italic text-[#EBB79D]",
    name: "text-[40px] leading-[1.05]",
  },
  events: {
    list: "flex flex-col gap-12",
    card: "",
    head: "flex flex-col gap-3",
    name: "text-[36px]",
    when: "my-4 flex items-stretch gap-4 bg-[#A84E2C] px-4 py-4 text-white",
    time: "text-[48px]",
    place: "border-l-4 border-[#2B2826] pl-4",
  },
  album: {
    grid: "flex flex-col gap-10",
    item: "ml-auto w-[72%] even:mr-auto even:ml-0",
    wide: "",
    image: "aspect-[3/4]",
    wideImage: "max-h-[640px]",
  },
  schedule: "",
  timeline: { layout: "index", line: "border-current/40" },
  opening: { text: "pt-[47vh] text-[#2B2826]", button: "bg-[#2B2826] text-[#FAF7F2]" },
  badge: { bride: "bg-[#EBCFC0] text-[#2B2826]", groom: "bg-[#2B2826] text-[#FAF7F2]", both: "bg-[#EAE4DA] text-[#2B2826]" },
};
