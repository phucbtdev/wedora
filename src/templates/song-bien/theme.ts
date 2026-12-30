import type { TemplateTheme } from "../shared/theme";

/** Bên biển: bưu thiếp đặt nghiêng, ảnh lấy ngay, mép sóng trôi. */
export const songBienTheme: TemplateTheme = {
  page: "bg-[#0E4A5A] text-[#E9F7F4]",
  alt: "bg-[#FBEFD9] text-[#0E4A5A]",
  heading: "font-dancing font-bold [font-size-adjust:0.42]",
  title: "text-center text-[36px] leading-[1.2]",
  accent: "text-[#FFC7A8]",
  altAccent: "text-[#A83E27]",
  line: "border-[#3E979F]",
  button: "rounded-full",
  edge: {
    svg: '<path d="M0 26V14C20 14 30 0 60 0S100 14 120 14V26Z"/>',
    width: 120, height: 26, trim: "#5DB0B5", fill: { page: "#0E4A5A", alt: "#FBEFD9" }, drift: true,
  },
  pattern: {
    svg: '<path d="M0 20Q15 8 30 20T60 20M60 60Q75 48 90 60T120 60" fill="none" stroke="#000" stroke-width="2.5" stroke-linecap="round"/>',
    width: 120, height: 80, page: "#5DB0B533", alt: "#3E979F26",
  },
  reveal: "tilt",
  families: {
    grid: "flex flex-col gap-5",
    card: "mr-7 rounded-[28px] rounded-bl-none bg-[#0E4A5A] px-6 py-6 text-[#E9F7F4] even:mr-0 even:ml-7 even:rounded-bl-[28px] even:rounded-br-none even:bg-[#FF9E80] even:text-[#0A3340]",
    side: "text-[24px]",
    name: "text-[30px]",
  },
  events: {
    list: "flex flex-col gap-8",
    card: "relative rounded-md bg-[#FFFDF6] px-5 py-6 text-[#0E4A5A] shadow-xl odd:-rotate-1 even:rotate-1 before:absolute before:inset-x-0 before:top-0 before:h-2.5 before:rounded-t-md before:bg-[repeating-linear-gradient(115deg,#FF9E80_0_14px,transparent_14px_24px,#1C7384_24px_38px,transparent_38px_48px)]",
    head: "flex flex-col gap-2 pt-2",
    name: "text-[29px] text-[#A83E27]",
    when: "my-4 flex items-center gap-4 border-y border-dashed border-[#3E979F] py-3",
    time: "text-[34px]",
    place: "",
  },
  album: {
    grid: "flex flex-col gap-7 px-7",
    item: "relative w-[74%] bg-[#FFFDF6] p-2.5 pb-10 shadow-xl odd:-rotate-3 even:rotate-3 even:self-end",
    wide: "relative bg-[#FFFDF6] p-3 pb-12 shadow-xl -rotate-1",
    image: "aspect-square",
    wideImage: "max-h-[560px]",
  },
  schedule: "rounded-[28px] border-2 border-[#3E979F] bg-[#0E4A5A] px-3 py-5",
  timeline: { layout: "cards", line: "border-[#5DB0B5]" },
  opening: { text: "pt-[50vh] text-white", button: "bg-[#FFC7A8] text-[#0E4A5A]" },
  badge: { bride: "bg-[#FFC7A8] text-[#0E4A5A]", groom: "bg-[#0A3340] text-[#E9F7F4]", both: "bg-[#FFE3A3] text-[#0E4A5A]" },
};
