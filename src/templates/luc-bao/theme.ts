import type { TemplateTheme } from "../shared/theme";

/** Malachite xanh lục bảo vân vàng, lan trắng, khung cắt giác như mặt ngọc. */
export const lucBaoTheme: TemplateTheme = {
  page: "bg-[#04211A] text-[#FBF7EC]",
  alt: "bg-[#F6F0E1] text-[#12352A]",
  heading: "font-cormorant-sc font-semibold lining-nums",
  title: "text-center text-[38px] leading-[1.15]",
  accent: "text-[#F6E2A8]",
  altAccent: "text-[#0C5A43]",
  line: "border-[#CFA24A]",
  button: "rounded-none",
  submit: "bg-[#0C5A43] text-[#FBF7EC]",
  edge: {
    svg: '<path d="M0 4H24L58 32H142L176 4H200V46H0Z"/>',
    width: 200, height: 46, trim: "#CFA24A", rim: 3, fill: { page: "#04211A", alt: "#F6F0E1" },
  },
  pattern: { svg: '<g fill="none" stroke="#000"><path stroke-width="1.6" d="M50 6H110L154 50V130L110 174H50L6 130V50Z"/><path d="M56 22H104L138 56V124L104 158H56L22 124V56ZM64 42H96L118 64V116L96 138H64L42 116V64ZM50 6L64 42M110 6L96 42M154 50L118 64M154 130L118 116M110 174L96 138M50 174L64 138M6 130L42 116M6 50L42 64"/></g>', width: 160, height: 180, page: "#CFA24A1F", alt: "#0C5A431A" },
  reveal: "facet",
  families: {
    grid: "flex flex-col gap-7",
    card: "emerald-cut emerald-stone px-1 py-2 text-center text-[#FBF7EC]",
    side: "mb-3 text-[25px] leading-tight text-[#F6E2A8] after:mx-auto after:mt-2 after:block after:h-px after:w-24 after:bg-[#CFA24A]",
    name: "text-[28px] text-[#F6E2A8]",
  },
  events: {
    list: "flex flex-col gap-10",
    card: "bg-[#FBF7EC] pb-8 text-center text-[#12352A] outline-1 outline-offset-[7px] outline-[#CFA24A]",
    head: "emerald-head flex flex-col items-center gap-2.5 px-5 pt-7 pb-16",
    name: "text-[35px] text-[#F6E2A8]",
    when: "mb-5 flex flex-col items-center gap-3 px-5",
    time: "emerald-stud z-[1] -mt-10 flex h-21 w-50 items-center justify-center pb-1 text-[46px] text-[#FFF6DC]",
    place: "px-5",
  },
  album: {
    grid: "grid grid-cols-2 gap-3 px-4",
    item: "emerald-photo self-start",
    wide: "emerald-photo col-span-2",
    image: "aspect-[3/4]",
    wideImage: "max-h-[600px]",
  },
  schedule: "",
  timeline: { layout: "facets", line: "emerald-story border-[#CFA24A]" },
  opening: { text: "pt-[53vh] text-[#FBF7EC]", button: "bg-[#F6E2A8] text-[#04211A]" },
  badge: { bride: "bg-[#FBF7EC] text-[#12352A]", groom: "bg-[#04211A] text-[#F6E2A8]", both: "bg-[#F6E2A8] text-[#3B2A05]" },
};
