import type { TemplateTheme } from "../shared/theme";

/** Vạt bốn góc theo kiểu art deco. */
const cut = "[clip-path:polygon(26px_0,calc(100%-26px)_0,100%_26px,100%_calc(100%-26px),calc(100%-26px)_100%,26px_100%,0_calc(100%-26px),0_26px)]";

/** Paris thập niên 1920: đen và vàng kim, chữ hoa hình học, góc vạt. */
export const demParisTheme: TemplateTheme = {
  page: "bg-[#14130F] text-[#F3E7CC]",
  alt: "bg-[#174A3C] text-[#F8EFDA]",
  heading: "font-josefin font-semibold",
  title: "text-center text-[29px] leading-[1.3] tracking-[0.08em] uppercase",
  accent: "text-[#E6C67F]",
  altAccent: "text-[#F0D592]",
  line: "border-[#8F6C2E]",
  button: "rounded-none border-2",
  edge: {
    svg: '<path d="M0 28L24 0L48 28Z"/>',
    width: 48, height: 28, trim: "#E6C67F", fill: { page: "#14130F", alt: "#174A3C" },
  },
  pattern: {
    svg: '<g fill="none" stroke="#000" stroke-width="1.5"><path d="M50 100L0 50M50 100L14 28M50 100L34 14M50 100V8M50 100L66 14M50 100L86 28M50 100L100 50M0 50A50 50 0 0 1 100 50M0 100L-50 50M0 100L0 58M0 100L18 62M100 100L82 62M100 100V58"/></g>',
    width: 100, height: 100, page: "#E6C67F1c", alt: "#F0D59221",
  },
  reveal: "drop",
  families: {
    grid: "grid grid-cols-2 items-stretch gap-1.5",
    card: "border-y-[6px] border-double border-[#E6C67F] bg-[#14130F] px-3 py-7 text-center",
    side: "text-[19px] tracking-[0.06em] text-[#E6C67F] uppercase",
    name: "text-[25px] text-[#F0D592]",
  },
  events: {
    list: "flex flex-col gap-9",
    card: `bg-[#E6C67F] p-0.5 ${cut} *:bg-[#1D1B15]`,
    head: "flex flex-col items-center gap-3 px-8 pt-8 pb-5 text-center [clip-path:polygon(25px_0,calc(100%-25px)_0,100%_25px,100%_100%,0_100%,0_25px)]",
    name: "text-[27px] text-[#E6C67F]",
    when: "grid grid-cols-2 items-center gap-4 bg-[#E6C67F]! px-6 py-4 text-[#14130F] *:last:border-l-2 *:last:border-[#14130F] *:last:pl-4",
    time: "text-right text-[42px] pt-2",
    place: "px-6 pt-6 pb-9 text-center [clip-path:polygon(0_0,100%_0,100%_calc(100%-25px),calc(100%-25px)_100%,25px_100%,0_calc(100%-25px))]",
  },
  album: {
    grid: "grid grid-cols-2 gap-3 px-5",
    item: `bg-[#E6C67F] p-1 ${cut}`,
    wide: `col-span-2 bg-[#E6C67F] p-1.5 ${cut}`,
    image: `aspect-square ${cut}`,
    wideImage: `max-h-[600px] ${cut}`,
  },
  schedule: "border-y-[6px] border-double border-[#8F6C2E] py-6",
  timeline: { layout: "stairs", line: "border-[#E6C67F]" },
  opening: { text: "pt-[52vh] text-[#F8EFDA]", button: "bg-[#E6C67F] text-[#14130F]" },
  badge: { bride: "bg-[#F3E7CC] text-[#14130F]", groom: "bg-[#1E5A49] text-white", both: "bg-[#E6C67F] text-[#14130F]" },
};
