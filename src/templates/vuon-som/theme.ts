import type { TemplateTheme } from "../shared/theme";

/** Tiệc vườn: thẻ bo tròn, khung vòm, mép thảm cỏ. */
export const vuonSomTheme: TemplateTheme = {
  page: "bg-[#DDE9CB] text-[#1F3D29]",
  alt: "bg-[#2F5237] text-[#EEF5E2]",
  heading: "font-lora font-medium italic",
  title: "text-center text-[34px] leading-[1.2]",
  accent: "text-[#1F3D29]",
  altAccent: "text-[#F9D772]",
  line: "border-[#8FAE7C]",
  button: "rounded-full",
  edge: {
    svg: '<path d="M0 30V22C5 20 6 12 4 4C11 9 13 16 13 21C17 17 18 8 16 0C24 7 26 15 25 21C30 18 33 12 34 6C38 13 37 19 36 22C42 20 46 14 48 8C51 14 49 20 48 22C52 22 57 19 60 15C61 19 60 22 60 22V30Z"/>',
    width: 60, height: 30, trim: "#8FB98A", fill: { page: "#DDE9CB", alt: "#2F5237" },
  },
  pattern: {
    svg: '<g><path d="M30 60C18 48 20 32 32 24C42 36 42 50 30 60ZM30 60C44 60 56 52 58 40C44 38 34 46 30 60Z"/><path d="M110 130C98 126 90 114 94 102C106 106 114 118 110 130ZM110 130C118 120 132 118 140 126C132 136 120 138 110 130Z"/><circle cx="118" cy="44" r="4"/><circle cx="46" cy="118" r="4"/></g>',
    width: 160, height: 160, page: "#6E915926", alt: "#8FB98A24",
  },
  reveal: "sway",
  families: {
    grid: "grid grid-cols-2 gap-3",
    card: "[border-radius:80px_80px_24px_24px] bg-[#EEF5E2] px-3 pt-16 pb-7 text-center text-[#1F3D29]",
    side: "text-[22px] text-[#2F5237]",
    name: "text-[23px]",
  },
  events: {
    list: "flex flex-col gap-5",
    card: "rounded-[32px] bg-[#F6FAEE] px-6 py-6 outline-2 -outline-offset-8 outline-dashed outline-[#8FAE7C]",
    head: "flex flex-col items-start gap-2.5",
    name: "text-[28px]",
    when: "my-4 flex items-center gap-4",
    time: "text-[44px] text-[#A8412E]",
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 gap-4 px-6",
    item: "",
    wide: "col-span-2",
    image: "aspect-[3/4] [border-radius:80px_80px_24px_24px]",
    wideImage: "max-h-[600px] [border-radius:170px_170px_28px_28px]",
  },
  schedule: "",
  timeline: { layout: "path", line: "border-dashed border-[#6E9159]" },
  opening: { text: "pt-[33vh] text-[#EEF5E2]", button: "bg-[#F9D772] text-[#1F3D29]" },
  badge: { bride: "bg-[#FFE3A3] text-[#1F3D29]", groom: "bg-[#2F5237] text-[#EEF5E2]", both: "bg-[#F9C95C] text-[#1F3D29]" },
};
