import type { TemplateTheme } from "../shared/theme";

/** Tiệc tối: chữ lớn canh trái, kẻ mảnh như thực đơn, ảnh so le. */
export const ruouVangTheme: TemplateTheme = {
  page: "bg-[#4A0F1F] text-[#F6D9D3]",
  alt: "bg-[#F9E6E1] text-[#4A0F1F]",
  heading: "font-cormorant font-semibold",
  title: "text-left text-[50px] leading-[0.95]",
  accent: "text-[#FBEDE8]",
  altAccent: "text-[#8E2F45]",
  line: "border-[#8E3A4B]",
  button: "rounded-full",
  edge: {
    svg: '<path d="M0 34C120 34 180 0 300 0S480 34 600 34V35H0Z"/>',
    width: 600, height: 34, trim: "#E3A79C", fill: { page: "#4A0F1F", alt: "#F9E6E1" },
  },
  pattern: {
    svg: '<g fill="none" stroke="#000" stroke-width="1.2"><circle cx="120" cy="150" r="110"/><circle cx="120" cy="150" r="104"/><circle cx="230" cy="250" r="110"/><circle cx="230" cy="250" r="104"/></g>',
    width: 360, height: 400, page: "#E3A79C38", alt: "#8E2F4522",
  },
  reveal: "sides",
  families: {
    grid: "flex flex-col gap-10 px-2",
    card: "border-l-2 border-[#8E2F45] pl-5 even:border-r-2 even:border-l-0 even:pr-5 even:pl-0 even:text-right",
    side: "text-[22px] italic text-[#8E2F45]",
    name: "text-[40px] leading-[1]",
  },
  events: {
    list: "flex flex-col",
    card: "border-t border-[#8E3A4B] pt-6 pb-9 last:pb-0",
    head: "flex flex-col gap-2",
    name: "text-[40px] text-[#FBEDE8]",
    when: "my-4 flex items-end gap-4",
    time: "text-[72px] text-[#E3A79C]",
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 items-start gap-3",
    item: "odd:pr-5 even:mt-14 even:pl-5",
    wide: "col-span-2",
    image: "aspect-[3/4]",
    wideImage: "max-h-[640px]",
  },
  schedule: "",
  timeline: { layout: "center", line: "border-[#E3A79C]" },
  opening: { text: "pt-[55vh] text-[#FBEDE8]", button: "bg-[#FBEDE8] text-[#4A0F1F]" },
  badge: { bride: "bg-[#F9E6E1] text-[#4A0F1F]", groom: "bg-[#7B2A40] text-[#FBEDE8]", both: "bg-[#E3A79C] text-[#4A0F1F]" },
};
