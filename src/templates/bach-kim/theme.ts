import type { TemplateTheme } from "../shared/theme";

/** Trắng tinh, xám ngọc lạnh và bạch kim; chữ mảnh in hoa, các khối nổi như kiến trúc hiện đại. */
export const bachKimTheme: TemplateTheme = {
  page: "bg-white text-[#1D2228]",
  alt: "bg-[#EDF0F4] text-[#1D2228]",
  heading: "font-raleway font-normal tracking-[0.05em] uppercase lining-nums",
  title: "text-center text-[29px] leading-[1.3]",
  accent: "text-[#1D2228]",
  altAccent: "text-[#1D2228]",
  line: "border-[#9AA3AE]",
  button: "rounded-full",
  submit: "bg-[#1D2228] text-white",
  edge: {
    svg: '<path d="M0 34C50 54 110 8 200 8S340 14 390 34V70H0Z"/>',
    width: 390, height: 70, trim: "#AEB6C0", rim: 2.5, fill: { page: "#FFFFFF", alt: "#EDF0F4" },
  },
  pattern: { svg: '<g fill="none" stroke="#000" stroke-width="1.2"><path d="M0 20C60 -10 90 70 150 40S240 -4 300 20"/><path d="M0 29C60 3 90 75 150 48S240 8 300 29"/><path d="M0 38C60 16 90 80 150 56S240 20 300 38"/><path d="M0 47C60 29 90 85 150 64S240 32 300 47"/><path d="M0 56C60 42 90 90 150 72S240 44 300 56"/><path d="M0 65C60 55 90 95 150 80S240 56 300 65"/><path d="M0 74C60 68 90 100 150 88S240 68 300 74"/><path d="M0 83C60 81 90 105 150 96S240 80 300 83"/><path d="M0 92C60 94 90 110 150 104S240 92 300 92"/></g>', width: 300, height: 190, page: "#6B76841C", alt: "#6B768424" },
  reveal: "tide",
  families: {
    grid: "flex flex-col gap-8 [&>*:nth-child(even)]:rounded-[28px_110px_28px_110px] [&>*:nth-child(even)]:text-right",
    card: "platinum-raised rounded-[110px_28px_110px_28px] px-8 py-9",
    side: "mb-3 text-[20px]",
    name: "text-[22px] leading-[1.3] tracking-[0.02em]!",
  },
  events: {
    list: "flex flex-col gap-11",
    card: "platinum-raised overflow-hidden rounded-[36px_36px_84px_36px] pb-14",
    head: "platinum-sheen flex items-center justify-between gap-3 px-6 py-5 flex-row-reverse",
    name: "text-[21px] leading-tight tracking-[0.02em]!",
    when: "px-6 pt-5 pb-3",
    time: "platinum-text mb-1 block text-[78px] leading-none tracking-normal!",
    place: "pr-6 pl-6",
  },
  album: {
    grid: "grid grid-cols-2 gap-5 px-5",
    item: "self-start rounded-[90px_20px_90px_20px] border-[7px] border-white shadow-[10px_16px_34px_-10px_rgb(60_70_84/0.45)] outline-1 outline-[#C9D0D8] [&_img]:rounded-[83px_13px_83px_13px]",
    wide: "col-span-2 rounded-[130px_24px_130px_24px] border-8 border-white shadow-[10px_18px_40px_-10px_rgb(60_70_84/0.45)] outline-1 outline-[#C9D0D8] [&_img]:rounded-[122px_16px_122px_16px]",
    image: "aspect-[4/5]",
    wideImage: "max-h-[600px]",
  },
  schedule: "",
  timeline: { layout: "discs", line: "border-[#AEB6C0]" },
  opening: { text: "pt-[55vh] text-[#1D2228]", button: "bg-[#1D2228] text-white" },
  badge: { bride: "bg-white text-[#1D2228]", groom: "bg-[#1D2228] text-white", both: "bg-[#5A6470] text-white" },
};
