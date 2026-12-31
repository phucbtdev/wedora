import type { TemplateTheme } from "../shared/theme";

/** Lễ ăn hỏi: giấy dó, sơn son thếp vàng, trống đồng, và màu xanh của trầu cau. */
export const trauCauTheme: TemplateTheme = {
  page: "bg-[#FBF5E8] text-[#3A1A14]",
  alt: "bg-[#F1E3C6] text-[#3A1A14]",
  heading: "font-upright font-semibold lining-nums",
  title: "text-center text-[44px] leading-[1.1]",
  accent: "text-[#A8281C]",
  altAccent: "text-[#8C1D14]",
  line: "border-[#C39A4A]",
  button: "rounded-full",
  submit: "bg-[#A8281C] text-white",
  edge: {
    svg: '<path d="M0 34V28C0 16 11 13 24 3C37 13 48 16 48 28V34Z"/>',
    width: 48, height: 34, trim: "#C39A4A", rim: 2.5, fill: { page: "#FBF5E8", alt: "#F1E3C6" },
  },
  pattern: { svg: '<g fill="#000" stroke="none"><path transform="translate(48 34) scale(.62)" d="M46 -1L20 -5C14 -10 6 -9 2 -5L-8 -4C-14 -14 -22 -22 -34 -26C-30 -16 -26 -10 -20 -4L-46 -2L-24 2L-44 8L-18 5C-22 12 -24 18 -34 24C-20 22 -12 14 -6 6L8 5C14 5 18 2 21 0ZM10 -8C4 -14 -4 -16 -12 -15C-6 -12 -2 -9 2 -6Z"/><path transform="translate(128 94) scale(.62)" d="M46 -1L20 -5C14 -10 6 -9 2 -5L-8 -4C-14 -14 -22 -22 -34 -26C-30 -16 -26 -10 -20 -4L-46 -2L-24 2L-44 8L-18 5C-22 12 -24 18 -34 24C-20 22 -12 14 -6 6L8 5C14 5 18 2 21 0ZM10 -8C4 -14 -4 -16 -12 -15C-6 -12 -2 -9 2 -6Z"/></g><g fill="none" stroke="#000" stroke-width="1.4"><circle cx="128" cy="34" r="9"/><circle cx="128" cy="34" r="2.500"/><circle cx="48" cy="94" r="9"/><circle cx="48" cy="94" r="2.500"/></g>', width: 160, height: 120, page: "#C39A4A1f", alt: "#A8281C12" },
  reveal: "hinge",
  families: {
    grid: "flex flex-col gap-9 px-3",
    card: "relative bg-[#8C1D14] px-8 py-7 text-center text-[#FFF1D2] shadow-[inset_0_3px_0_#C39A4A,inset_0_-3px_0_#C39A4A] before:absolute before:-inset-y-2.5 before:-left-3 before:w-6 before:rounded-full before:border-2 before:border-[#C39A4A] before:bg-[linear-gradient(90deg,#75160F,#CF4A36_45%,#6A130D)] after:absolute after:-inset-y-2.5 after:-right-3 after:w-6 after:rounded-full after:border-2 after:border-[#C39A4A] after:bg-[linear-gradient(90deg,#75160F,#CF4A36_45%,#6A130D)]",
    side: "mb-1 text-[28px] text-[#F0D79A]",
    name: "text-[34px] text-[#F0D79A]",
  },
  events: {
    list: "flex flex-col gap-10",
    card: "bg-[#FFFDF7] px-5 pb-6 text-center shadow-[0_3px_0_#EFE3C8,0_4px_0_#C9B385,0_7px_0_#F6ECD6,0_8px_0_#C9B385,0_18px_30px_-14px_rgb(58_26_20/0.45)]",
    head: "relative -mx-5 flex flex-col items-center gap-2.5 rounded-t-xl border-b-4 border-[#C39A4A] bg-[#A8281C] px-5 pt-7 pb-4 text-[#FFF1D2] before:absolute before:-top-2.5 before:left-[24%] before:h-7 before:w-2.5 before:rounded-full before:border before:border-[#8A6526] before:bg-[#F0D79A] after:absolute after:-top-2.5 after:right-[24%] after:h-7 after:w-2.5 after:rounded-full after:border after:border-[#8A6526] after:bg-[#F0D79A]",
    name: "text-[32px]",
    when: "mb-4 flex flex-col items-center border-b border-dashed border-[#C39A4A] pt-6 pb-4",
    time: "mb-2 text-[76px] text-[#A8281C]",
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 gap-x-7 gap-y-8 px-6",
    item: "relative bg-[#E9D6AE] px-2 py-6 before:absolute before:-inset-x-1.5 before:top-0 before:h-2.5 before:rounded-full before:bg-[linear-gradient(#CF4A36,#75160F)] after:absolute after:-inset-x-1.5 after:bottom-0 after:h-2.5 after:rounded-full after:bg-[linear-gradient(#CF4A36,#75160F)]",
    wide: "relative col-span-2 bg-[#E9D6AE] px-3 py-8 before:absolute before:-inset-x-1.5 before:top-0 before:h-2.5 before:rounded-full before:bg-[linear-gradient(#CF4A36,#75160F)] after:absolute after:-inset-x-1.5 after:bottom-0 after:h-2.5 after:rounded-full after:bg-[linear-gradient(#CF4A36,#75160F)]",
    image: "aspect-[3/4]",
    wideImage: "max-h-[600px]",
  },
  schedule: "",
  timeline: { layout: "tags", line: "border-[#A8281C]" },
  opening: { text: "pt-[53vh] text-[#FFF1D2]", button: "bg-[#F0D79A] text-[#4A0D08]" },
  badge: { bride: "bg-[#FFF1D2] text-[#75160F]", groom: "bg-[#2B1512] text-[#FFF1D2]", both: "bg-[#F0D79A] text-[#4A0D08]" },
};
