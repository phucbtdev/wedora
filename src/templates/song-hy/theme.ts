import type { TemplateTheme } from "../shared/theme";

/** Lễ cổ truyền: khung vàng kép, câu đối, mép vân mây. */
export const songHyTheme: TemplateTheme = {
  page: "bg-[#A5161D] text-[#FFE9C2]",
  alt: "bg-[#FFF1DC] text-[#4D0910]",
  heading: "font-yeseva",
  title: "text-center text-[36px] leading-[1.15]",
  accent: "text-[#F6CE73]",
  altAccent: "text-[#A5161D]",
  line: "border-[#C9565B]",
  button: "rounded-none",
  edge: {
    svg: '<path d="M0 26V22C6 22 8 18 8 14C8 6 15 0 24 0S40 6 40 14C40 18 42 22 48 22S56 18 56 15C56 10 60 7 64 7S72 10 72 15C72 19 75 22 80 22V26Z"/>',
    width: 80, height: 26, trim: "#E9B44C", fill: { page: "#A5161D", alt: "#FFF1DC" },
  },
  pattern: {
    svg: '<path d="M0 40A40 40 0 0 1 80 40M12 40A28 28 0 0 1 68 40M24 40A16 16 0 0 1 56 40M-40 80A40 40 0 0 1 40 80M-28 80A28 28 0 0 1 28 80M-16 80A16 16 0 0 1 16 80M40 80A40 40 0 0 1 120 80M52 80A28 28 0 0 1 108 80M64 80A16 16 0 0 1 96 80" fill="none" stroke="#000" stroke-width="1.5"/>',
    width: 80, height: 80, page: "#F6CE731f", alt: "#A5161D14",
  },
  reveal: "rise",
  families: {
    grid: "grid grid-cols-2 gap-3",
    card: "border-[5px] border-double border-[#E9B44C] bg-[#A5161D] px-3 py-6 text-center text-[#FFE9C2]",
    side: "text-[24px] text-[#F6CE73]",
    name: "text-[23px] text-[#F6CE73]",
  },
  events: {
    list: "flex flex-col gap-6",
    card: "border-[6px] border-double border-[#E9B44C] bg-[#7E0D14] px-5 py-7 text-center",
    head: "flex flex-col items-center gap-3",
    name: "text-[30px] text-[#F6CE73]",
    when: "my-4 flex flex-col items-center gap-2 border-y border-[#C98A1B] py-4",
    time: "text-[52px] text-[#FFE9C2]",
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 gap-3 px-5",
    item: "border-[5px] border-double border-[#E9B44C] p-1.5",
    wide: "col-span-2 border-[5px] border-double border-[#E9B44C] p-1.5",
    image: "aspect-[4/5]",
    wideImage: "max-h-[600px]",
  },
  schedule: "",
  timeline: { layout: "line", line: "border-[#E9B44C]" },
  opening: { text: "pt-[50vh] text-[#FFE9C2]", button: "bg-[#F6CE73] text-[#4D0910]" },
  badge: { bride: "bg-[#FFF1DC] text-[#7E0D14]", groom: "bg-[#4D0910] text-[#FFE9C2]", both: "bg-[#F6CE73] text-[#4D0910]" },
};
