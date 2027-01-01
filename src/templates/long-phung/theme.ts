import type { TemplateTheme } from "../shared/theme";

/** Đỏ son, men lam và men ngọc viền vàng, như đồ pháp lam trong cung Huế. */
export const longPhungTheme: TemplateTheme = {
  page: "bg-[#6A0A17] text-[#FFF1D6]",
  alt: "bg-[#FFF4DF] text-[#47101A]",
  heading: "font-philosopher font-bold",
  title: "text-center text-[35px] leading-[1.2]",
  accent: "text-[#F8DF9C]",
  altAccent: "text-[#9A1426]",
  line: "border-[#D2A351]",
  button: "rounded-xl border-2",
  submit: "bg-[#0E4A57] text-[#FFF1D6]",
  edge: {
    svg: '<path d="M0 44V31C10 32 15 29 18 24C12 12 27 5 35 13C36 -2 62 -2 64 12C74 5 88 13 82 24C86 30 92 32 104 31V44Z"/>',
    width: 104, height: 44, trim: "#D2A351", rim: 2.5, fill: { page: "#6A0A17", alt: "#FFF4DF" },
  },
  pattern: { svg: '<g fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round"><path d="M8 62C20 64 24 58 30 58C25 46 35 36 45 41C47 24 74 23 76 41C88 35 99 47 92 58C100 59 108 64 122 62M35 59C31 50 40 42 46 48C49 52 44 57 40 54M58 59C50 44 60 31 70 37C77 42 71 52 64 48M84 58C80 48 88 39 94 46"/><path d="M98 138C110 140 114 134 120 134C115 122 125 112 135 117C137 100 164 99 166 117C178 111 189 123 182 134M125 135C121 126 130 118 136 124C139 128 134 133 130 130M148 135C140 120 150 107 160 113C167 118 161 128 154 124"/></g>', width: 200, height: 160, page: "#F0CC7C1C", alt: "#15717A17" },
  reveal: "coil",
  families: {
    grid: "flex flex-col gap-8",
    card: "enamel-fret px-3 pt-5 pb-6 text-center text-[#FFF1D6]",
    side: "mx-auto mb-3 w-fit rounded-full border-2 border-[#F0CC7C] bg-[#0E4A57] px-7 py-1.5 text-[21px] leading-tight text-[#FBE3A6]",
    name: "text-[29px] text-[#F8DF9C]",
  },
  events: {
    list: "flex flex-col gap-10",
    card: "overflow-hidden rounded-[28px] border-[3px] border-[#F0CC7C] bg-[#FFF8EA] pb-7 text-center text-[#47101A] shadow-[0_24px_38px_-22px_rgb(20_0_4/0.95)]",
    head: "enamel-clouds flex flex-col items-center gap-2.5 px-5 pt-6 pb-15",
    name: "text-[31px] text-[#FBE3A6]",
    when: "mb-5 flex flex-col items-center gap-3 px-5",
    time: "-mt-2 rounded-full border-[3px] border-[#F0CC7C] bg-[#0E4A57] px-7 py-3 text-[38px] text-[#FFF1D6] outline-2 outline-offset-2 outline-[#0E4A57]",
    place: "px-5",
  },
  album: {
    grid: "grid grid-cols-2 gap-3 px-3",
    item: "enamel-photo self-start [&_img]:outline-[1.5px] [&_img]:outline-[#F0CC7C]",
    wide: "enamel-photo col-span-2 [&_img]:outline-[1.5px] [&_img]:outline-[#F0CC7C]",
    image: "aspect-[4/5]",
    wideImage: "max-h-[600px]",
  },
  schedule: "",
  timeline: { layout: "spine", line: "enamel-spine border-[#D2A351]" },
  opening: { text: "pt-[53vh] text-[#FFF1D6]", button: "bg-[#F8DF9C] text-[#5B0712]" },
  badge: { bride: "bg-[#FFD9CC] text-[#5B0712]", groom: "bg-[#0E4A57] text-white", both: "bg-[#FBE3A6] text-[#47300A]" },
};
