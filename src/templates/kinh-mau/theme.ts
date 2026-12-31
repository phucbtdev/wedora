import type { TemplateTheme } from "../shared/theme";

/** Vòm nhọn nhà thờ cổ, làm khung cho ảnh album. */
const lancet = "[clip-path:polygon(50%_0,60%_5%,70%_11%,79%_18%,87%_25%,93%_32%,97%_39%,100%_47%,100%_100%,0_100%,0_47%,3%_39%,7%_32%,13%_25%,21%_18%,30%_11%,40%_5%)]";
/** Viền ghép ô kính năm màu, có nẹp chì ở giữa. */
const glassEdge = "border-[13px] border-transparent [background:linear-gradient(#FBF4E2,#FBF4E2)_padding-box,repeating-linear-gradient(135deg,#B3193F_0_24px,#0B0B20_24px_27px,#F2B441_27px_51px,#0B0B20_51px_54px,#2459B8_54px_78px,#0B0B20_78px_81px,#0F8466_81px_105px,#0B0B20_105px_108px,#7A35A0_108px_132px,#0B0B20_132px_135px)_border-box]";

/** Nhà thờ cổ về đêm: kính ghép màu, vòm nhọn, chữ gothic. */
export const kinhMauTheme: TemplateTheme = {
  page: "bg-[#14143A] text-[#F8EFD8]",
  alt: "bg-[#F1E7D2] text-[#1B1B3F]",
  heading: "font-grenze font-medium",
  title: "text-center text-[46px] leading-[1.02]",
  accent: "text-[#F7C767]",
  altAccent: "text-[#8E1737]",
  line: "border-[#F2B441]",
  button: "rounded-md",
  edge: {
    svg: '<path d="M0 36V30C9 24 18 12 22 0C26 12 35 24 44 30V36Z"/>',
    width: 44, height: 36, trim: "#F2B441", fill: { page: "#14143A", alt: "#F1E7D2" },
  },
  pattern: {
    svg: '<g fill="none" stroke="#000" stroke-width="2"><path d="M0 40L28 0L56 40L28 80Z"/><circle cx="28" cy="40" r="11"/><path d="M28 29V51M17 40H39"/></g>',
    width: 56, height: 80, page: "#6C7BE02e", alt: "#8E173714",
  },
  reveal: "lift",
  families: {
    grid: "flex flex-col gap-6",
    card: "relative overflow-hidden rounded-t-[120px] border-4 border-[#F2B441] bg-[#8E1737] px-6 pt-10 pb-8 text-center text-[#FBF4E2] even:bg-[#1B3F8F]",
    side: "text-[26px] text-[#F7C767]",
    name: "text-[36px]",
  },
  events: {
    list: "flex flex-col gap-8",
    card: `px-5 py-6 text-[#1B1B3F] ${glassEdge}`,
    head: "flex flex-wrap items-center justify-between gap-3",
    name: "w-full text-[38px] text-[#8E1737]",
    when: "-mx-5 my-4 flex items-center gap-4 bg-[#1B1B4A] px-5 py-3.5 text-[#F8EFD8]",
    time: "text-[46px] text-[#F7C767]",
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 gap-3 px-4",
    item: `bg-[#F2B441] p-1 ${lancet}`,
    wide: `col-span-2 bg-[#F2B441] p-1.5 ${lancet}`,
    image: `aspect-[5/8] ${lancet}`,
    wideImage: `aspect-[3/4] ${lancet}`,
  },
  schedule: "",
  timeline: { layout: "windows", line: "border-[#F2B441]" },
  opening: { text: "pt-[50vh] text-[#F8EFD8]", button: "bg-[#F2B441] text-[#14143A]" },
  badge: { bride: "bg-[#B3193F] text-white", groom: "bg-[#1B3F8F] text-white", both: "bg-[#F2B441] text-[#14143A]" },
};
