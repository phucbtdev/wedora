import type { TemplateTheme } from "../shared/theme";

/** Băng lụa vắt ngang, hai đầu cắt đuôi én. */
const satin = "bg-[linear-gradient(100deg,#9DBFE6,#DCEBFA_22%,#B4D0EE_46%,#EAF4FD_72%,#9DBFE6)] [clip-path:polygon(0_0,100%_0,calc(100%-16px)_50%,100%_100%,0_100%,16px_50%)]";

/** Cẩm tú cầu xanh phấn: ren trắng, băng lụa satin, nơ. */
export const camTuCauTheme: TemplateTheme = {
  page: "bg-[#EAF3FC] text-[#24385C]",
  alt: "bg-[#C6DCF2] text-[#24385C]",
  heading: "font-style-script [font-size-adjust:0.5]",
  title: "text-center text-[36px] leading-[1.4]",
  accent: "text-[#2F5687]",
  altAccent: "text-[#264975]",
  line: "border-[#7FA3D1]",
  button: "rounded-full",
  submit: "bg-[#2F5687] text-white",
  edge: {
    svg: '<path fill-rule="evenodd" d="M0 30V16A8 8 0 0 1 8 8A12 12 0 0 1 32 8A8 8 0 0 1 40 16V30ZM20 5A4 4 0 1 0 20 13A4 4 0 1 0 20 5ZM6 15A2.500 2.500 0 1 0 6 20A2.500 2.500 0 1 0 6 15ZM34 15A2.500 2.500 0 1 0 34 20A2.500 2.500 0 1 0 34 15Z"/>',
    width: 40, height: 30, trim: "#FFFFFF", rim: 9, fill: { page: "#EAF3FC", alt: "#C6DCF2" },
  },
  pattern: { svg: '<g fill="#000" stroke="none"><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(38 46) rotate(20) scale(1.5)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(38 46) rotate(110) scale(1.5)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(38 46) rotate(200) scale(1.5)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(38 46) rotate(290) scale(1.5)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(150 110) rotate(50) scale(1.1)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(150 110) rotate(140) scale(1.1)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(150 110) rotate(230) scale(1.1)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(150 110) rotate(320) scale(1.1)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(66 176) rotate(10) scale(0.9)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(66 176) rotate(100) scale(0.9)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(66 176) rotate(190) scale(0.9)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(66 176) rotate(280) scale(0.9)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(178 232) rotate(70) scale(1.4)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(178 232) rotate(160) scale(1.4)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(178 232) rotate(250) scale(1.4)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(178 232) rotate(340) scale(1.4)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(30 280) rotate(35) scale(1.1)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(30 280) rotate(125) scale(1.1)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(30 280) rotate(215) scale(1.1)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(30 280) rotate(305) scale(1.1)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(118 300) rotate(0) scale(0.7)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(118 300) rotate(90) scale(0.7)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(118 300) rotate(180) scale(0.7)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(118 300) rotate(270) scale(0.7)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(196 20) rotate(40) scale(0.7)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(196 20) rotate(130) scale(0.7)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(196 20) rotate(220) scale(0.7)"/><path d="M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z" transform="translate(196 20) rotate(310) scale(0.7)"/></g>', width: 220, height: 330, page: "#7FA3D11f", alt: "#FFFFFF52" },
  reveal: "unroll",
  families: {
    grid: "flex flex-col gap-8",
    card: "px-3 py-6 text-center lace-frame",
    side: "mx-auto mb-4 w-fit bg-[#2F5687] px-9 py-1 text-[22px] text-white [clip-path:polygon(0_0,100%_0,calc(100%-12px)_50%,100%_100%,0_100%,12px_50%)]",
    name: "text-[29px] text-[#2F5687]",
  },
  events: {
    list: "flex flex-col gap-10",
    card: "rounded-[28px] bg-white px-5 pt-8 pb-7 text-center shadow-[0_14px_34px_-14px_rgb(47_86_135/0.45)]",
    head: "flex flex-col items-center gap-2.5",
    name: "text-[32px] text-[#2F5687]",
    when: `-mx-8 my-5 flex items-center justify-center gap-3 px-6 py-4 text-left ${satin}`,
    time: "text-[32px] min-[390px]:text-[38px]",
    place: "",
  },
  album: {
    grid: "grid grid-cols-2 gap-4 px-2",
    item: "lace-frame",
    wide: "col-span-2 lace-frame",
    image: "aspect-[4/5]",
    wideImage: "max-h-[600px]",
  },
  schedule: "px-1 py-5 lace-frame",
  timeline: { layout: "ribbon", line: "border-[#7FA3D1]" },
  opening: { text: "pt-[47vh] text-[#24385C]", button: "bg-[#2F5687] text-white" },
  badge: { bride: "bg-[#F9E1EC] text-[#24385C]", groom: "bg-[#2F5687] text-white", both: "bg-[#CDE6DD] text-[#24385C]" },
};
