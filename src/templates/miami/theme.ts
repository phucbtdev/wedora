import type { TemplateTheme } from "../shared/theme";

/** Khách sạn ven biển màu kẹo: hồng phấn, bạc hà, mái hiên sọc, khung tròn. */
export const miamiTheme: TemplateTheme = {
  page: "bg-[#FFDDE4] text-[#4A1532]",
  alt: "bg-[#C4F0E4] text-[#12404A]",
  heading: "font-sansita font-semibold",
  title: "text-center text-[38px] leading-[1.15]",
  accent: "text-[#B01E5C]",
  altAccent: "text-[#0B5F66]",
  line: "border-[#E8457E]",
  button: "rounded-full border-2",
  edge: {
    svg: '<path d="M0 34V31H22A23 23 0 0 1 68 31H90V34ZM43 0H47V6H43ZM20 9L23 6L28 11L25 14ZM70 9L67 6L62 11L65 14ZM10 24L12 20L18 23L16 27ZM80 24L78 20L72 23L74 27Z"/>',
    width: 90, height: 34, trim: "#E8457E", fill: { page: "#FFDDE4", alt: "#C4F0E4" },
  },
  pattern: {
    svg: '<g fill="none" stroke="#000" stroke-width="3" stroke-linecap="round"><path d="M50 110C46 84 46 60 50 14M50 96C34 90 22 80 16 62M50 96C66 90 78 80 84 62M50 76C36 70 26 60 22 42M50 76C64 70 74 60 78 42M50 54C42 48 36 40 34 26M50 54C58 48 64 40 66 26"/><path d="M130 170C128 154 128 140 130 116M130 160C120 156 112 148 110 136M130 160C140 156 148 148 150 136M130 144C124 140 119 134 118 124M130 144C136 140 141 134 142 124"/></g>',
    width: 170, height: 190, page: "#E8457E1c", alt: "#2FA9AE2e",
  },
  reveal: "swing",
  families: {
    grid: "grid grid-cols-2 gap-3",
    card: "rounded-[90px] border-[6px] border-white bg-[#E8F9F4] px-2.5 pt-14 pb-12 text-center outline-2 outline-[#E8457E] even:bg-[#FFE9ED]",
    side: "text-[23px] text-[#B01E5C]",
    name: "text-[24px]",
  },
  events: {
    list: "flex flex-col gap-9",
    // Dải sọc phía trên là mái hiên, mép dưới uốn tròn.
    card: "relative rounded-b-[36px] bg-white px-5 pt-14 pb-7 shadow-[0_10px_0_#F7A9BC] before:absolute before:inset-x-0 before:top-0 before:h-10 before:[mask:radial-gradient(circle_10px_at_10px_calc(100%-10px),#000_98%,#0000)_0_0/20px_100%_repeat-x,linear-gradient(#000,#000)_0_0/100%_calc(100%-10px)_no-repeat] before:bg-[repeating-linear-gradient(90deg,#E8457E_0_20px,#FFFFFF_20px_40px)]",
    head: "flex flex-row-reverse items-center justify-between gap-3",
    name: "flex-1 text-[29px] text-[#B01E5C]",
    when: "my-4 flex items-center gap-4",
    time: "grid size-[104px] shrink-0 place-items-center rounded-full bg-[#0B5F66] text-[31px] text-white",
    place: "border-t-4 border-dotted border-[#F7A9BC] pt-4",
  },
  album: {
    grid: "grid grid-cols-2 gap-4 px-5",
    item: "rounded-full bg-[repeating-conic-gradient(#E8457E_0_15deg,#FFFFFF_15deg_30deg)] p-3",
    wide: "col-span-2 rounded-[200px] bg-[repeating-linear-gradient(135deg,#E8457E_0_18px,#FFFFFF_18px_36px)] p-3.5",
    image: "aspect-square rounded-full",
    wideImage: "max-h-[620px] rounded-[186px]",
  },
  schedule: "rounded-[36px] bg-[#FFDDE4] px-3 py-7 outline-4 outline-white",
  timeline: { layout: "awnings", line: "border-[#E8457E]" },
  opening: { text: "pt-[47vh] text-[#4A1532]", button: "bg-[#0B5F66] text-white" },
  badge: { bride: "bg-[#FFC2CF] text-[#4A1532]", groom: "bg-[#0B5F66] text-white", both: "bg-[#FFE29A] text-[#4A1532]" },
};
