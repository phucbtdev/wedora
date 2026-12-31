import type { TemplateTheme } from "../shared/theme";

/** Chữ mạ vàng. Hai đầu dải màu đều đủ tối để đọc rõ trên nền trắng. */
const foil = "bg-[linear-gradient(100deg,#7A5B1E,#A37B2C_38%,#80601F_62%,#9C7528)] bg-clip-text text-transparent";

/** Thiếp hoàng gia trắng: gia huy đôi thiên nga, viền vàng hai nét, chữ xanh đậm và nhiều khoảng trống. */
export const thienNgaTheme: TemplateTheme = {
  page: "bg-[#FCFCFD] text-[#1D2B53]",
  alt: "bg-[#E8ECF2] text-[#1D2B53]",
  heading: "font-pinyon [font-size-adjust:0.42] [-webkit-text-stroke:0.35px]",
  title: "text-center text-[46px] leading-[1.25]",
  accent: "text-[#7A5B1E]",
  altAccent: "text-[#1D2B53]",
  line: "border-[#C6A052]",
  button: "rounded-none",
  submit: "bg-[#1D2B53] text-white",
  edge: {
    svg: '<path d="M0 44V30C30 30 52 28 66 20C78 13 86 12 98 4C110 12 118 13 130 20C144 28 166 30 196 30V44Z"/>',
    width: 196, height: 44, trim: "#C6A052", rim: 2, fill: { page: "#FCFCFD", alt: "#E8ECF2" },
  },
  pattern: { svg: '<g fill="#000" stroke="none"><path d="M60 6C70 22 70 34 60 46C50 34 50 22 60 6ZM60 46C78 34 96 44 92 62C89 74 74 74 74 64C74 58 80 57 82 61C82 52 70 50 60 62C50 50 38 52 38 61C40 57 46 58 46 64C46 74 31 74 28 62C24 44 42 34 60 46ZM60 68C68 78 68 92 60 106C52 92 52 78 60 68ZM60 106C74 96 86 102 84 114C76 112 68 110 60 118C52 110 44 112 36 114C34 102 46 96 60 106Z"/><path d="M0 76C10 92 10 104 0 116ZM120 76C110 92 110 104 120 116ZM0 116C18 104 36 114 32 132C29 144 14 144 14 134C14 128 20 127 22 131C22 122 10 120 0 132ZM120 116C102 104 84 114 88 132C91 144 106 144 106 134C106 128 100 127 98 131C98 122 110 120 120 132Z"/></g>', width: 120, height: 152, page: "#1D2B5308", alt: "#FFFFFF66" },
  reveal: "press",
  families: {
    grid: "flex flex-col gap-6",
    card: "royal-plaque px-1 py-5 text-center",
    side: `mb-2 text-[30px] ${foil}`,
    name: "text-[36px]",
  },
  events: {
    list: "flex flex-col gap-14",
    card: "text-center",
    head: "flex flex-col items-center gap-3",
    name: "text-[40px]",
    when: "relative my-5 border-y border-[#C6A052] bg-white px-4 pt-5 pb-5 before:absolute before:inset-x-0 before:top-1 before:border-t before:border-[#C6A052]/50 after:absolute after:inset-x-0 after:bottom-1 after:border-t after:border-[#C6A052]/50",
    time: `block pb-1 text-[68px] leading-[1.2] ${foil}`,
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 gap-5",
    item: "bg-white p-2.5 shadow-[inset_0_0_0_1px_#C6A052,0_10px_22px_-12px_rgb(29_43_83/0.5)]",
    wide: "col-span-2 bg-white p-4 shadow-[inset_0_0_0_1px_#C6A052,0_14px_30px_-14px_rgb(29_43_83/0.5)]",
    image: "aspect-[3/4]",
    wideImage: "max-h-[600px]",
  },
  schedule: "royal-plaque py-2",
  timeline: { layout: "chapters", line: "border-[#C6A052]" },
  opening: { text: "pt-[44vh] text-[#1D2B53]", button: "bg-[#1D2B53] text-white" },
  badge: { bride: "bg-[#F6E9C6] text-[#1D2B53]", groom: "bg-[#1D2B53] text-white", both: "bg-[#D3DCEB] text-[#1D2B53]" },
};
