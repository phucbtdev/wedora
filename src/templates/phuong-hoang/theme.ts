import type { TemplateTheme } from "../shared/theme";

const gold = "bg-[linear-gradient(105deg,#F7E2AE,#D9AE5C_35%,#F7E2AE_60%,#C1913F)]";
const banner = "[clip-path:polygon(0_0,100%_0,100%_calc(100%-36px),50%_100%,0_calc(100%-36px))]";

/** Gấm đỏ đô thếp vàng: thẻ bài hai gia đình, cờ phướn ghi giờ lễ, hai sợi tơ bện dọc chuyện tình yêu. */
export const phuongHoangTheme: TemplateTheme = {
  page: "bg-[#5C0C1A] text-[#FBF1DD]",
  alt: "bg-[#FBF1DD] text-[#4E0914]",
  heading: "font-viaoda",
  title: "text-center text-[38px] leading-[1.2]",
  accent: "text-[#F0D08A]",
  altAccent: "text-[#8A1525]",
  line: "border-[#C6973F]",
  button: "rounded-full",
  submit: `${gold} text-[#4E0914]`,
  edge: {
    svg: '<path d="M0 38V34C12 34 24 30 30 4C36 30 48 34 60 34V38Z"/>',
    width: 60, height: 38, trim: "#D9AE5C", rim: 2.5, fill: { page: "#5C0C1A", alt: "#FBF1DD" },
  },
  pattern: { svg: '<path d="M0 32A32 32 0 0 1 32 0A32 32 0 0 1 64 32A32 32 0 0 1 32 64A32 32 0 0 1 0 32ZM0 0Q32 16 32 0M0 0Q16 32 32 32Q32 16 0 0ZM64 0Q32 16 32 32Q48 32 64 0ZM0 64Q32 48 32 32Q16 32 0 64ZM64 64Q48 32 32 32Q32 48 64 64Z" fill="none" stroke="#000" stroke-width="1.2"/>', width: 64, height: 64, page: "#D9AE5C24", alt: "#8A152512" },
  reveal: "swell",
  families: {
    grid: "flex flex-col gap-12 pt-6",
    card: "relative rounded-[30px] border-2 border-[#D9AE5C] bg-[linear-gradient(160deg,#7C1424,#4E0914)] px-6 pb-9 text-center text-[#FBF1DD] outline-1 -outline-offset-8 outline-[#D9AE5C]/60 shadow-[0_18px_32px_-16px_rgb(53_5_13/0.7)]",
    side: `relative z-10 mx-auto -mt-6 mb-5 w-fit rounded-full px-8 py-1.5 text-[24px] text-[#4E0914] shadow-[0_4px_12px_-4px_rgb(53_5_13/0.8)] ${gold}`,
    name: "text-[30px] text-[#F5D994]",
  },
  events: {
    list: "flex flex-col gap-12",
    card: `relative isolate ${gold} ${banner} px-6 pt-10 pb-16 text-center text-[#4E0914] before:absolute before:inset-x-[3px] before:top-3 before:bottom-[4px] before:-z-10 before:bg-[linear-gradient(#FFFAEF,#F9E9C8)] before:[clip-path:inherit]`,
    head: "flex flex-col items-center gap-3",
    name: "text-[32px]",
    when: "my-4 flex flex-col items-center",
    time: "mb-1 pb-1 text-[74px] text-[#8A1525]",
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 gap-4 px-5",
    item: `overflow-hidden rounded-tr-[64px] rounded-bl-[64px] p-[4px] ${gold} [&_img]:rounded-tr-[60px] [&_img]:rounded-bl-[60px]`,
    wide: `col-span-2 overflow-hidden rounded-tl-[64px] rounded-br-[64px] p-[4px] ${gold} [&_img]:rounded-tl-[60px] [&_img]:rounded-br-[60px]`,
    image: "aspect-[4/5]",
    wideImage: "max-h-[600px]",
  },
  schedule: "",
  timeline: { layout: "braid", line: "border-[#C6973F]" },
  opening: { text: "pt-[56vh] text-[#FBF1DD]", button: "bg-[#F0D08A] text-[#4E0914]" },
  badge: { bride: "bg-[#8A1525] text-white", groom: "bg-[#35050D] text-[#F7E2AE]", both: "bg-[#E9C67E] text-[#4E0914]" },
};
