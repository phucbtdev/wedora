import type { TemplateTheme } from "../shared/theme";

/** Chữ thếp vàng. Hai đầu dải màu đều đủ tối để đọc rõ trên nền trắng. */
const gilt = "bg-[linear-gradient(105deg,#7A5B1E,#A37B2C_40%,#80601F_65%,#99732A)] bg-clip-text text-transparent";

/** Cẩm thạch trắng vân vàng, lan hồ điệp, chữ đen thanh đậm như bìa tạp chí. */
export const hoDiepTheme: TemplateTheme = {
  page: "bg-white text-[#2A2723]",
  alt: "bg-[#EFEDEA] text-[#2A2723]",
  heading: "font-serif-display",
  title: "text-center text-[36px] leading-[1.2]",
  accent: "text-[#7A5B1E]",
  altAccent: "text-[#6E5119]",
  line: "border-[#C9A24E]",
  button: "rounded-none",
  submit: "bg-[#2A2723] text-[#F4E3B4]",
  edge: {
    svg: '<path d="M0 30L34 18L62 25L104 6L132 14L176 2L214 20L246 13L290 34L330 24L360 30V46H0Z"/>',
    width: 360, height: 46, trim: "#C9A24E", rim: 2.5, fill: { page: "#FFFFFF", alt: "#EFEDEA" },
  },
  pattern: { svg: '<g fill="none" stroke="#000"><path stroke-width="1.600" d="M0 60L34 84L70 78L110 122L150 116L186 160L220 156L260 200M0 200L30 214L58 260M58 0L82 34L126 40L160 74L204 70L260 60"/><path stroke-width=".8" d="M110 122L104 156L128 188L120 226M160 74L172 100M34 84L24 116L40 146M220 156L236 130M126 40L148 18"/></g>', width: 260, height: 260, page: "#8A6A2C1c", alt: "#8A6A2C2b" },
  reveal: "stretch",
  families: {
    grid: "flex flex-col gap-12 px-3 pt-2",
    card: "relative bg-white px-6 py-8 text-center shadow-[0_18px_34px_-20px_rgb(42_39_35/0.55)] before:absolute before:-top-2.5 before:-left-2.5 before:size-24 before:border-t-2 before:border-l-2 before:border-[#C9A24E] after:absolute after:-right-2.5 after:-bottom-2.5 after:size-24 after:border-r-2 after:border-b-2 after:border-[#C9A24E]",
    side: `text-[24px] ${gilt}`,
    name: "text-[29px]",
  },
  events: {
    list: "flex flex-col gap-12",
    card: "border-l-[5px] bg-white py-2 pl-6 text-left [border-image:linear-gradient(#F1DDA6,#C9A24E_30%,#F4E3B4_55%,#A47C31)_1]",
    head: "flex flex-col-reverse items-start gap-2",
    name: "text-[32px]",
    when: "mt-1 mb-4",
    time: `-ml-0.5 block pb-2 text-[80px] ${gilt}`,
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 px-4 [&>*:nth-child(3n)]:mt-16 [&>*:nth-child(3n)]:-ml-6 [&>*:nth-child(3n+2)]:-mr-2",
    item: "z-[2] self-start border-[6px] border-white bg-white shadow-[0_12px_28px_-10px_rgb(42_39_35/0.5)]",
    wide: "col-span-2 -mb-10 border-b-[3px] border-[#C9A24E]",
    image: "aspect-[4/5]",
    wideImage: "max-h-[600px]",
  },
  schedule: "",
  timeline: { layout: "stem", line: "border-[#C9A24E]" },
  opening: { text: "pt-[49vh] text-[#2A2723]", button: "bg-[#2A2723] text-[#F4E3B4]" },
  badge: { bride: "bg-[#F4E9CC] text-[#4A3710]", groom: "bg-[#2A2723] text-white", both: "bg-[#DCD8D2] text-[#2A2723]" },
};
