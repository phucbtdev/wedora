import type { TemplateTheme } from "../shared/theme";

const gold = "bg-[linear-gradient(135deg,#F8E8BE,#C39A4A_30%,#FBEFCB_52%,#B58A3B_74%,#EBD294)]";

/** Trắng ngà và lụa champagne, vòng vàng là họa tiết duy nhất, nhiều khoảng trống. */
export const mocLanTheme: TemplateTheme = {
  page: "bg-[#FBF8F2] text-[#2E2620]",
  alt: "bg-[#EFE5D2] text-[#2E2620]",
  heading: "font-bodoni italic",
  title: "text-center text-[36px] leading-[1.2]",
  accent: "text-[#7B5A1E]",
  altAccent: "text-[#6B4D17]",
  line: "border-[#C39A4A]",
  button: "rounded-full",
  submit: "bg-[#2E2620] text-[#F8E8BE]",
  edge: {
    svg: '<path d="M0 46V9H258A42 34 0 0 0 342 9H600V46Z"/>',
    width: 600, height: 46, centered: true, trim: "#C39A4A", rim: 2, fill: { page: "#FBF8F2", alt: "#EFE5D2" },
  },
  pattern: { svg: '<g fill="none" stroke="#000" stroke-width="1.4"><circle cx="130" cy="180" r="118"/><circle cx="262" cy="252" r="118"/></g>', width: 390, height: 620, page: "#C39A4A33", alt: "#9A743038" },
  reveal: "arc",
  families: {
    grid: "flex flex-col gap-12 pt-2",
    card: "relative isolate px-4 pt-16 text-center before:absolute before:top-0 before:left-1/2 before:-z-10 before:size-44 before:-translate-x-1/2 before:rounded-full before:border-[3px] before:border-[#C39A4A] before:mask-[linear-gradient(#000_30%,transparent_78%)]",
    side: "mb-3 text-[26px] text-[#7B5A1E]",
    name: "text-[30px]",
  },
  events: {
    list: "flex flex-col gap-8",
    card: "rounded-[40px] bg-[linear-gradient(155deg,#FFFFFF_10%,#F8F0E2_45%,#FFFFFF_62%,#EFE2C9)] px-6 pt-9 pb-8 text-center shadow-[0_22px_40px_-26px_rgb(125_98_56/0.75)]",
    head: "flex flex-col items-center gap-3",
    name: "text-[32px]",
    when: "my-5 flex flex-col items-center gap-3",
    time: `grid size-40 place-items-center rounded-full text-[46px] text-[#2E2620] [background:radial-gradient(closest-side,#FFFDF8_calc(100%-5px),transparent_calc(100%-4px)),linear-gradient(135deg,#F8E8BE,#C39A4A_30%,#FBEFCB_52%,#B58A3B_74%,#EBD294)]`,
    place: "[&>div]:justify-center",
  },
  album: {
    grid: "grid grid-cols-2 gap-4 px-4 [&>*:nth-child(3n)]:mt-10",
    item: `self-start overflow-hidden rounded-full p-[3px] ${gold} [&_img]:rounded-full`,
    wide: `col-span-2 overflow-hidden rounded-[44px] p-[3px] ${gold} [&_img]:rounded-[41px]`,
    image: "aspect-[5/8]",
    wideImage: "max-h-[600px]",
  },
  schedule: "",
  timeline: { layout: "rings", line: "border-[#C39A4A]" },
  opening: { text: "pt-[49vh] text-[#2E2620]", button: "bg-[#2E2620] text-[#F8E8BE]" },
  badge: { bride: "bg-[#F3DFD3] text-[#5E3524]", groom: "bg-[#2F4636] text-white", both: "bg-[#E6D2A4] text-[#3D2C0C]" },
};
