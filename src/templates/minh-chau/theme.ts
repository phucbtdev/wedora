import type { TemplateTheme } from "../shared/theme";

/** Ánh xà cừ: trắng ngả hồng, kem rồi xanh rất nhạt. */
const nacre = "bg-[linear-gradient(125deg,#FFFFFF,#F3DDD5_24%,#FFFDFC_42%,#DDE8EA_60%,#FBEAE4_78%,#FFFFFF)]";
const pearl = "before:rounded-full before:bg-[radial-gradient(circle_at_36%_30%,#FFFFFF_8%,#FFFBF9_26%,#F5E8E3_52%,#E0CECB_74%,#C8B6B8_92%,#DCCFCE)] before:shadow-[0_12px_18px_-8px_rgb(110_80_76/0.6)]";

/** Trắng xà cừ và vàng hồng. Chỉ có vỏ sò và ngọc, còn lại là khoảng trống. */
export const minhChauTheme: TemplateTheme = {
  page: "bg-[#FBF8F6] text-[#33292A]",
  alt: "bg-[#EFE4E0] text-[#33292A]",
  heading: "font-spectral font-light",
  title: "text-center text-[36px] leading-[1.25]",
  accent: "text-[#8A4F3C]",
  altAccent: "text-[#7C4432]",
  line: "border-[#CFA494]",
  button: "rounded-full",
  submit: "bg-[#33292A] text-[#FBE9E1]",
  edge: {
    svg: '<path d="M0 44V37A28.5 28.5 0 0 1 49.1 30.4A28.5 28.5 0 0 1 98.2 25.1A28.5 28.5 0 0 1 147.3 21.1A28.5 28.5 0 0 1 196.4 18.5A28.5 28.5 0 0 1 245.5 17.2A28.5 28.5 0 0 1 294.5 17.2A28.5 28.5 0 0 1 343.6 18.5A28.5 28.5 0 0 1 392.7 21.1A28.5 28.5 0 0 1 441.8 25.1A28.5 28.5 0 0 1 490.9 30.4A28.5 28.5 0 0 1 540 37V44Z"/>',
    width: 540, height: 44, centered: true, trim: "#B98470", rim: 1.5, fill: { page: "#FBF8F6", alt: "#EFE4E0" },
  },
  pattern: { svg: '<path d="M105.5 750.6L-580.7 678.5M109.4 732.2L-546.8 519M117.1 715L-480.5 370M128.1 699.8L-384.7 238.1M142.1 687.2L-263.5 129M158.4 677.8L-122.3 47.4M176.3 672L32.8 -3M195 670L195 -20M213.7 672L357.2 -3M231.6 677.8L512.3 47.4M247.9 687.2L653.5 129M261.9 699.8L774.7 238.1M272.9 715L870.5 370M280.6 732.2L936.8 519M284.5 750.6L970.7 678.5" fill="none" stroke="#000" stroke-width="1.2"/>', width: 390, height: 760, page: "#B9847016", alt: "#B984701F" },
  reveal: "open",
  families: {
    grid: "flex flex-col gap-14 pt-2",
    card: `relative px-3 pt-22 text-center before:absolute before:top-0 before:left-1/2 before:size-16 before:-translate-x-1/2 ${pearl}`,
    side: "mb-2 text-[22px] text-[#7C4432]",
    name: "text-[32px]",
  },
  events: {
    list: "flex flex-col gap-9",
    card: "shell-card rounded-[32px] px-6 pt-9 pb-8 text-center shadow-[0_0_0_1px_#E6CFC6,0_26px_44px_-28px_rgb(110_80_76/0.7)]",
    head: "flex flex-col items-center gap-3",
    name: "text-[32px]",
    when: "mt-2 mb-5 flex flex-col items-center",
    time: "text-[92px] leading-[1.12] text-[#8A4F3C]",
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 gap-x-4 gap-y-5 px-5 [&>*:nth-child(3n)]:-mb-8 [&>*:nth-child(3n)]:mt-8",
    item: `self-start overflow-hidden rounded-[34px] p-2.5 shadow-[0_18px_30px_-18px_rgb(110_80_76/0.6)] ${nacre} [&_img]:rounded-[25px]`,
    wide: `col-span-2 overflow-hidden rounded-[40px] p-3 shadow-[0_22px_36px_-20px_rgb(110_80_76/0.6)] ${nacre} [&_img]:rounded-[29px]`,
    image: "aspect-[4/5]",
    wideImage: "max-h-[600px]",
  },
  schedule: "",
  timeline: { layout: "growth", line: "border-[#CFA494]" },
  opening: { text: "pt-[52vh] text-[#33292A]", button: "bg-[#33292A] text-[#FBE9E1]" },
  badge: { bride: "bg-[#F3D3C8] text-[#4A2519]", groom: "bg-[#33292A] text-white", both: "bg-[#DCE8EA] text-[#22383D]" },
};
