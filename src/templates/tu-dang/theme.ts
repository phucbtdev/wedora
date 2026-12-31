import type { TemplateTheme } from "../shared/theme";

/** Vườn tử đằng: tím phấn, giấy trắng, nét vàng hồng, chữ tím than. */
export const tuDangTheme: TemplateTheme = {
  page: "bg-[#FBF8FF] text-[#43296E]",
  alt: "bg-[#E9DFF8] text-[#43296E]",
  heading: "font-allura [font-size-adjust:0.42] [-webkit-text-stroke:0.4px]",
  title: "text-center text-[42px] leading-[1.2]",
  accent: "text-[#6B459F]",
  altAccent: "text-[#5B3790]",
  line: "border-[#B99CE2]",
  button: "rounded-2xl",
  submit: "bg-[#6B459F] text-white",
  edge: {
    svg: '<path d="M0 40V34C26 34 40 27 52 13C59 4 72 3 76 12C79 21 70 26 65 20C66 32 84 34 110 34V40Z"/>',
    width: 110, height: 40, trim: "#CDAA6B", rim: 2, fill: { page: "#FBF8FF", alt: "#E9DFF8" },
  },
  pattern: { svg: '<g fill="#000"><g transform="translate(32 34) rotate(-14) scale(1)"><path d="M0 3C-13 5 -17 -5 -12 -11C-8 -15 -3 -13 0 -10C3 -13 8 -15 12 -11C17 -5 13 5 0 3ZM0 5C-8 4 -9 13 -2 18C0 19 1 18 1 16C4 19 9 11 6 6C4 4 2 4 0 5Z"/></g><g transform="translate(104 96) rotate(18) scale(1)"><path d="M0 3C-13 5 -17 -5 -12 -11C-8 -15 -3 -13 0 -10C3 -13 8 -15 12 -11C17 -5 13 5 0 3ZM0 5C-8 4 -9 13 -2 18C0 19 1 18 1 16C4 19 9 11 6 6C4 4 2 4 0 5Z"/></g><g transform="translate(104 30) rotate(30) scale(0.55)"><path d="M0 3C-13 5 -17 -5 -12 -11C-8 -15 -3 -13 0 -10C3 -13 8 -15 12 -11C17 -5 13 5 0 3ZM0 5C-8 4 -9 13 -2 18C0 19 1 18 1 16C4 19 9 11 6 6C4 4 2 4 0 5Z"/></g><g transform="translate(34 102) rotate(-30) scale(0.55)"><path d="M0 3C-13 5 -17 -5 -12 -11C-8 -15 -3 -13 0 -10C3 -13 8 -15 12 -11C17 -5 13 5 0 3ZM0 5C-8 4 -9 13 -2 18C0 19 1 18 1 16C4 19 9 11 6 6C4 4 2 4 0 5Z"/></g><circle cx="68" cy="66" r="2"/><circle cx="138" cy="66" r="2"/></g>', width: 140, height: 132, page: "#8F6CC414", alt: "#FFFFFF66" },
  reveal: "lean",
  families: {
    grid: "flex flex-col gap-14 px-4 py-4",
    card: "relative isolate px-4 py-8 text-center before:absolute before:inset-0 before:-z-10 before:-rotate-4 before:border before:border-[#CDAA6B] before:bg-[#CDB6EE] after:absolute after:inset-0 after:-z-10 after:bg-white after:outline-1 after:-outline-offset-8 after:outline-[#CDAA6B] after:shadow-[0_12px_26px_-12px_rgb(75_47_120/0.5)]",
    side: "text-[32px] text-[#6B459F]",
    name: "text-[31px]",
  },
  events: {
    list: "flex flex-col gap-12",
    card: "rounded-t-[180px] bg-white px-6 pt-16 pb-7 text-center outline-1 -outline-offset-8 outline-[#CDAA6B] shadow-[0_16px_34px_-16px_rgb(75_47_120/0.5)]",
    head: "flex flex-col items-center gap-3",
    name: "text-[40px]",
    when: "-mx-6 my-5 flex flex-col items-center gap-1 bg-[linear-gradient(90deg,transparent,#E9DFF8_25%_75%,transparent)] px-8 py-4",
    time: "pb-1 text-[60px] text-[#6B459F]",
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 items-start gap-5 px-5 [&>*:nth-child(3n)]:mt-10",
    item: "overflow-hidden rounded-t-[999px] border border-[#CDAA6B] bg-white p-1.5 [&_img]:rounded-t-[999px]",
    wide: "col-span-2 overflow-hidden rounded-t-[999px] border border-[#CDAA6B] bg-white p-2 [&_img]:rounded-t-[999px]",
    image: "aspect-[3/5]",
    wideImage: "max-h-[600px]",
  },
  schedule: "",
  timeline: { layout: "folds", line: "border-[#B99CE2]" },
  opening: { text: "pt-[50vh] text-[#43296E]", button: "bg-[#6B459F] text-white" },
  badge: { bride: "bg-[#E9DFF8] text-[#43296E]", groom: "bg-[#5B3790] text-white", both: "bg-[#F5E6C4] text-[#43296E]" },
};
