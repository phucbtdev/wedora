import type { TemplateTheme } from "../shared/theme";

/** Đêm công chiếu phim: thảm đỏ, bảng đèn rạp hát, vé xem phim, cuộn phim. */
export const hollywoodTheme: TemplateTheme = {
  page: "bg-[#E6E7EC] text-[#16171D]",
  alt: "bg-[#8E0E22] text-[#FFF6E4]",
  heading: "font-chonburi",
  title: "text-center text-[31px] leading-[1.35]",
  accent: "text-[#8E0E22]",
  altAccent: "text-[#FFE2A0]",
  line: "border-[#A9ADBA]",
  button: "rounded-full border-2",
  edge: {
    svg: '<path d="M0 24V20H3A11 11 0 0 1 25 20H31A11 11 0 0 1 53 20H56V24Z"/>',
    width: 56, height: 24, trim: "#E2AE45", fill: { page: "#E6E7EC", alt: "#8E0E22" },
  },
  pattern: {
    svg: '<path d="M40 14L46 32H65L50 43L56 61L40 50L24 61L30 43L15 32H34ZM110 84L114 96H127L117 104L121 116L110 109L99 116L103 104L93 96H106ZM112 20L114 27H121L115 31L117 38L112 34L107 38L109 31L103 27H110ZM36 98L38 104H44L39 108L41 114L36 110L31 114L33 108L28 104H34Z"/>',
    width: 140, height: 130, page: "#A9ADBA2b", alt: "#FFE2A01a",
  },
  reveal: "flip",
  families: {
    grid: "flex flex-col gap-6",
    // Khoét hai nửa vòng tròn ở hai bên như vé xem phim.
    card: "bg-[#FFF6E4] px-10 py-7 text-center text-[#16171D] [mask:radial-gradient(circle_16px_at_0_50%,#0000_98%,#000)_left/51%_100%_no-repeat,radial-gradient(circle_16px_at_100%_50%,#0000_98%,#000)_right/51%_100%_no-repeat]",
    side: "border-b-2 border-dashed border-[#8E0E22] pb-3 mb-2 text-[23px] text-[#8E0E22]",
    name: "text-[27px]",
  },
  events: {
    list: "flex flex-col gap-8",
    // Viền chấm tròn vàng trên nền đỏ là dãy bóng đèn của bảng hiệu.
    card: "border-[12px] border-dotted border-[#FFD98A] bg-[#8E0E22] text-center text-[#16171D] *:bg-[#FFFDF6] *:px-4",
    head: "flex flex-col items-center gap-3 pt-6",
    name: "text-[27px] text-[#8E0E22]",
    when: "flex flex-col items-center gap-2 py-4",
    time: "bg-[#16171D] px-5 pt-3 pb-3 text-[40px] text-[#FFE2A0]",
    place: "pb-6",
  },
  album: {
    // Viền đứt trắng trên nền đen thành hai hàng lỗ của cuộn phim.
    grid: "mx-4 flex flex-col gap-2.5 border-x-[14px] border-dashed border-white bg-[#16171D] px-3 py-3",
    item: "",
    wide: "",
    image: "aspect-[4/3] rounded-sm",
    wideImage: "max-h-[560px] rounded-sm",
  },
  schedule: "border-t-8 border-[#8E0E22] bg-[#E6E7EC] px-2 pt-5 pb-6 shadow-md",
  timeline: { layout: "film", line: "border-[#A9ADBA]" },
  opening: { text: "pt-[42vh] text-white", button: "bg-[#FFE2A0] text-[#16171D]" },
  badge: { bride: "bg-[#8E0E22] text-white", groom: "bg-[#16171D] text-white", both: "bg-[#FFD98A] text-[#16171D]" },
};
