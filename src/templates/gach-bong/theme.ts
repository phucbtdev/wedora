import type { TemplateTheme } from "../shared/theme";

/** Đông Dương: ghép ô như sàn gạch, vé hai mảnh màu, tiêu đề trên biển hiệu. */
export const gachBongTheme: TemplateTheme = {
  page: "bg-[#FAF0DC] text-[#143B39]",
  alt: "bg-[#1F5350] text-[#FAF0DC]",
  heading: "font-philosopher font-bold",
  title: "-mx-6 bg-[#F0C566] px-8 py-4 text-center text-[34px] leading-[1.15] [&_*]:text-[#143B39]!",
  accent: "text-[#A9472C]",
  altAccent: "text-[#F0C566]",
  line: "border-[#D9A441]",
  button: "rounded-lg border-2",
  edge: {
    svg: '<path d="M0 0H18V9H36V0H54V9H72V30H0Z"/>',
    width: 72, height: 30, trim: "#A9472C", fill: { page: "#FAF0DC", alt: "#1F5350" },
  },
  pattern: {
    svg: '<path d="M0 0L60 60M60 0L0 60M30 0L60 30L30 60L0 30Z" fill="none" stroke="#000" stroke-width="1.5"/>',
    width: 60, height: 60, page: "#D9A4412e", alt: "#F0C5661f",
  },
  reveal: "zoom",
  families: {
    grid: "flex flex-col",
    card: "border-2 border-[#F0C566] bg-[#A9472C] px-5 py-6 even:border-t-0 even:bg-[#143B39]",
    side: "w-fit bg-[#F0C566] px-3 py-1 text-[20px] text-[#143B39]",
    name: "text-[30px] text-[#F9DFA0]",
  },
  events: {
    list: "flex flex-col gap-6",
    card: "grid grid-cols-[124px_minmax(0,1fr)] overflow-hidden rounded-2xl border-2 border-[#143B39] bg-[#FFFAF0]",
    head: "order-2 flex flex-col gap-2 border-b-2 border-dashed border-[#D9A441] px-4 py-4",
    name: "text-[25px] text-[#A9472C]",
    when: "order-1 row-span-2 flex flex-col items-center justify-center gap-4 bg-[#A9472C] px-2.5 py-5 text-center text-white",
    time: "text-[36px] text-[#FFE3A3]",
    place: "order-3 px-4 py-4",
  },
  album: {
    grid: "mx-5 grid grid-cols-2 gap-2 border-2 border-[#A9472C] bg-[#1F5350] p-2",
    item: "",
    wide: "col-span-2",
    image: "aspect-square",
    wideImage: "max-h-[560px]",
  },
  schedule: "border-2 border-[#D9A441] bg-[#FAF0DC] px-3 py-5",
  timeline: { layout: "board", line: "border-[#D9A441]" },
  opening: { text: "pt-[52vh] text-[#FAF0DC]", button: "bg-[#F0C566] text-[#143B39]" },
  badge: { bride: "bg-[#9E2A57] text-white", groom: "bg-[#1F5350] text-[#FAF0DC]", both: "bg-[#F0C566] text-[#143B39]" },
};
