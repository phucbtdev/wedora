import type { TemplateTheme } from "../shared/theme";

/** Thanh gỗ hồng đồng ở hai đầu tranh cuộn, hai núm tròn thò ra ngoài. */
const rod = "before:absolute before:-inset-x-3 before:-top-2 before:h-4 before:rounded-full before:bg-[linear-gradient(#EBC3B4,#C98C7A)] after:absolute after:-inset-x-3 after:-bottom-2 after:h-4 after:rounded-full after:bg-[linear-gradient(#EBC3B4,#C98C7A)]";
/** Vảy sóng trắng trên nền hồng. */
const waves = "bg-[#F9D3DC] bg-[radial-gradient(circle_at_50%_100%,transparent_0_5px,#FFF_5px_6px,transparent_6px_10px,#FFF_10px_11px,transparent_11px_15px,#FFF_15px_16px,transparent_16px)] [background-size:32px_16px]";

/** Anh đào bên hồ trăng: tranh cuộn, vảy sóng, cửa sổ hoa và mây hồng. */
export const anhDaoTheme: TemplateTheme = {
  page: "bg-[#FEF3F4] text-[#4A2733]",
  alt: "bg-[#F9D9E0] text-[#4A2733]",
  heading: "font-charm",
  title: "text-center text-[36px] leading-[1.4]",
  accent: "text-[#A63D62]",
  altAccent: "text-[#8E3152]",
  line: "border-[#D9A08F]",
  button: "rounded-full",
  submit: "bg-[#8E3152] text-white",
  edge: {
    svg: '<path d="M0 52V34C6 22 22 20 30 28C34 10 62 6 72 22C84 14 100 20 102 32C112 26 122 28 128 34C134 14 166 8 180 24C192 16 210 22 212 34C222 28 234 28 240 34V52Z"/>',
    width: 240, height: 52, trim: "#D9A08F", rim: 2, fill: { page: "#FEF3F4", alt: "#F9D9E0" },
  },
  pattern: { svg: '<g fill="none" stroke="#000" stroke-width="1.4" stroke-linecap="round"><ellipse cx="90" cy="60" rx="18" ry="6" stroke-dasharray="47 9" stroke-dashoffset="18"/><ellipse cx="90" cy="60" rx="36" ry="12" stroke-dasharray="94 18" stroke-dashoffset="36"/><ellipse cx="90" cy="60" rx="56" ry="18" stroke-dasharray="146 28" stroke-dashoffset="56"/><ellipse cx="90" cy="60" rx="78" ry="25" stroke-dasharray="203 39" stroke-dashoffset="78"/><ellipse cx="250" cy="170" rx="22" ry="7" stroke-dasharray="58 11" stroke-dashoffset="58"/><ellipse cx="250" cy="170" rx="45" ry="14" stroke-dasharray="117 22" stroke-dashoffset="76"/><ellipse cx="250" cy="170" rx="70" ry="22" stroke-dasharray="182 35" stroke-dashoffset="96"/><ellipse cx="250" cy="170" rx="98" ry="31" stroke-dasharray="254 49" stroke-dashoffset="118"/><ellipse cx="70" cy="270" rx="14" ry="5" stroke-dasharray="37 7" stroke-dashoffset="38"/><ellipse cx="70" cy="270" rx="29" ry="9" stroke-dasharray="75 14" stroke-dashoffset="56"/><ellipse cx="70" cy="270" rx="45" ry="14" stroke-dasharray="116 22" stroke-dashoffset="76"/><ellipse cx="70" cy="270" rx="62" ry="20" stroke-dasharray="162 31" stroke-dashoffset="98"/></g>', width: 340, height: 330, page: "#E58CA433", alt: "#FFFFFF9c" },
  reveal: "drift",
  families: {
    grid: "flex flex-col gap-12 px-3",
    card: `relative bg-white px-5 pt-10 pb-10 text-center outline-1 -outline-offset-8 outline-[#EBC3B4] shadow-[0_10px_24px_-10px_rgb(142_49_82/0.35)] ${rod}`,
    side: "mb-1 text-[23px] text-[#A63D62]",
    name: "text-[30px] text-[#8E3152]",
  },
  events: {
    list: "flex flex-col gap-10",
    card: "overflow-hidden rounded-[32px] border border-[#EBC3B4] bg-white px-5 pt-7 pb-7 text-center",
    head: "flex flex-col items-center gap-2",
    name: "text-[32px] text-[#8E3152]",
    when: `-mx-5 my-5 flex flex-col items-center gap-2 border-y border-[#D9A08F] px-5 py-4 ${waves}`,
    time: "grid size-[116px] place-items-center rounded-full bg-[radial-gradient(circle_at_38%_32%,#FFFFFF,#FFF4F0_60%,#FBDCD8)] text-[38px] text-[#8E3152] shadow-[0_0_26px_8px_#FFFFFF] [&+*]:rounded-2xl [&+*]:bg-white/90 [&+*]:px-4 [&+*]:py-1.5",
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 gap-4",
    item: "blossom-window bg-[#D9A08F] p-1",
    wide: "col-span-2 rounded-[40px] border border-[#D9A08F] bg-white p-2.5",
    image: "aspect-square blossom-window",
    wideImage: "max-h-[600px] rounded-[32px]",
  },
  schedule: "rounded-[32px] border border-[#EBC3B4] bg-white px-3 py-7",
  timeline: { layout: "moons", line: "border-[#D9A08F]" },
  opening: { text: "pt-[47vh] text-[#4A2733]", button: "bg-[#8E3152] text-white" },
  badge: { bride: "bg-[#FBDDE3] text-[#4A2733]", groom: "bg-[#8E3152] text-white", both: "bg-[#F6E3C4] text-[#4A2733]" },
};
