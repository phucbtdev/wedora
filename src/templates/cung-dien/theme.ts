import type { TemplateTheme } from "../shared/theme";

/** Cung điện Pháp: khung bầu dục mạ vàng, tường ốp gỗ, mép rèm rủ. */
export const cungDienTheme: TemplateTheme = {
  page: "bg-[#DCE8EE] text-[#22344C]",
  alt: "bg-[#233F6B] text-[#FBF6EA]",
  heading: "font-great-vibes [font-size-adjust:0.42]",
  title: "text-center text-[36px] leading-[1.25]",
  accent: "text-[#6E4F12]",
  altAccent: "text-[#F0D998]",
  line: "border-[#C9A24F]",
  button: "rounded-full",
  edge: {
    svg: '<path d="M0 34V8C0 24 16 32 32 32S64 24 64 8V34ZM0 8A5 5 0 0 1 5 8L0 14ZM64 8A5 5 0 0 0 59 8L64 14Z"/>',
    width: 64, height: 34, trim: "#C9A24F", fill: { page: "#DCE8EE", alt: "#233F6B" },
  },
  pattern: {
    svg: '<g fill="none" stroke="#000" stroke-width="2"><path d="M60 10C84 34 84 58 60 76C36 58 36 34 60 10ZM60 26C70 40 70 54 60 64C50 54 50 40 60 26ZM60 76C44 84 26 78 24 64C36 60 48 66 60 76ZM60 76C76 84 94 78 96 64C84 60 72 66 60 76ZM60 76V104M0 90C16 104 24 124 0 150M120 90C104 104 96 124 120 150"/></g><circle cx="60" cy="112" r="4"/><circle cx="60" cy="46" r="3"/>',
    width: 120, height: 160, page: "#8FB0C233", alt: "#F0D99824",
  },
  reveal: "bow",
  families: {
    grid: "flex flex-col gap-7",
    card: "[border-radius:50%_50%_50%_50%/90px_90px_90px_90px] border-4 border-[#C9A24F] bg-[#FBF6EA] px-8 py-12 text-center text-[#22344C] outline-1 outline-offset-4 outline-[#F0D998]",
    side: "text-[26px] text-[#6E4F12]",
    name: "text-[29px]",
  },
  events: {
    list: "flex flex-col gap-8",
    card: "rounded-tl-[72px] rounded-br-[72px] border border-[#C9A24F] bg-[#FBF6EA] px-6 py-9 text-center outline-1 -outline-offset-8 outline-[#C9A24F]",
    head: "flex flex-col items-center gap-3",
    name: "text-[34px] text-[#6E4F12]",
    when: "my-4 grid grid-cols-[1fr_auto] items-center gap-3 rounded-full bg-[#233F6B] px-6 py-3.5 text-left text-[#FBF6EA]",
    time: "order-2 text-[34px] text-[#F0D998]",
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 gap-5 px-6",
    item: "rounded-[50%] border-4 border-[#C9A24F] p-1 outline-1 outline-offset-2 outline-[#C9A24F]",
    wide: "col-span-2 rounded-[50%] border-[6px] border-[#C9A24F] p-1.5 outline-1 outline-offset-4 outline-[#C9A24F]",
    image: "aspect-[3/4] rounded-[50%]",
    wideImage: "aspect-[4/5] rounded-[50%]",
  },
  schedule: "rounded-tl-[72px] rounded-br-[72px] border border-[#C9A24F] bg-[#DCE8EE] px-3 py-9",
  timeline: { layout: "medallions", line: "border-[#C9A24F]" },
  opening: { text: "pt-[46vh] text-[#FBF6EA]", button: "bg-[#F0D998] text-[#22344C]" },
  badge: { bride: "bg-[#F3CDC8] text-[#22344C]", groom: "bg-[#233F6B] text-[#FBF6EA]", both: "bg-[#F0D998] text-[#22344C]" },
};
