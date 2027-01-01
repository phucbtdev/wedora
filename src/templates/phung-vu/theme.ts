import type { TemplateTheme } from "../shared/theme";

const gold = "bg-[linear-gradient(115deg,#F6DEA0,#C3913F_30%,#FBEBC2_55%,#B98736_80%,#F0D08A)]";
const gilt = `${gold} bg-clip-text text-transparent`;

/** Đỏ mận nhung và ngà, vàng chỉ dùng cho lông phượng và vài con số. Không khung, không hoa văn lặp. */
export const phungVuTheme: TemplateTheme = {
  page: "bg-[#4A0813] text-[#F7EFE4]",
  alt: "bg-[#F7EFE4] text-[#43101A]",
  heading: "font-playfair-sc lining-nums",
  title: "text-center text-[30px] leading-[1.3]",
  accent: "text-[#F0D08A]",
  altAccent: "text-[#7D1526]",
  line: "border-[#C6973F]",
  button: "rounded-full",
  submit: `${gold} text-[#38050E]`,
  edge: {
    svg: '<path d="M0 54V46C180 48 262 40 340 22C400 8 470 4 600 8V54Z"/>',
    width: 600, height: 54, centered: true, trim: "#D2A351", rim: 3, fill: { page: "#4A0813", alt: "#F7EFE4" },
  },
  pattern: { svg: '<g fill="none" stroke="#000" stroke-width="1.5"><path d="M-20 120C120 330 300 360 410 210"/><path d="M-20 170C120 380 300 410 410 260"/><path d="M-20 220C120 430 300 460 410 310"/></g>', width: 390, height: 820, page: "#D2A35124", alt: "#C6973F3D" },
  reveal: "soar",
  families: {
    grid: "flex flex-col",
    card: "px-3 py-9 text-center not-first:border-t-2 not-first:[border-image:linear-gradient(90deg,transparent,#C6973F_30%_70%,transparent)_1]",
    side: "mb-3 text-[20px] text-[#8A5A14]",
    name: "text-[27px] text-[#7D1526]",
  },
  events: {
    list: "flex flex-col gap-7",
    card: "plume-card overflow-hidden rounded-[22px] px-6 pt-8 pb-7 text-left text-[#F7EFE4] shadow-[inset_0_1px_0_#F0D08A99,0_22px_36px_-20px_rgb(20_0_4/0.9)]",
    head: "flex min-h-28 flex-col items-start gap-3 pr-28",
    name: "text-[27px]",
    when: "mt-2 mb-5",
    time: `block w-fit pb-1 text-[76px] leading-[1.15] ${gilt}`,
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 gap-x-4 gap-y-6 px-5",
    item: "[&_img]:rounded-br-[92px] even:[&_img]:rounded-br-none even:[&_img]:rounded-bl-[92px] border-b-[3px] border-[#D2A351] rounded-br-[92px] even:rounded-br-none even:rounded-bl-[92px]",
    wide: "col-span-2 rounded-bl-[150px] border-b-[4px] border-[#D2A351] [&_img]:rounded-bl-[150px]",
    image: "aspect-[3/4]",
    wideImage: "max-h-[600px]",
  },
  schedule: "",
  timeline: { layout: "plumes", line: "border-[#C6973F]" },
  opening: { text: "pt-[53vh] text-[#F7EFE4]", button: `${gold} text-[#38050E]` },
  badge: { bride: "bg-[#F4CFC8] text-[#5E0D1B]", groom: "bg-[#24060B] text-[#F0D08A]", both: "bg-[#F0D08A] text-[#38050E]" },
};
