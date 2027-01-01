import type { TemplateTheme } from "../shared/theme";

/** Mặt cỏ vừa cắt: sọc sáng tối xen kẽ. */
const mown = "bg-[repeating-linear-gradient(100deg,#DCEADB_0_30px,#CBDFC9_30px_60px)]";
/** Hố cát: mép cong tự do, viền cát vàng nhạt quanh ảnh. */
const sand = "bg-[#F4E5C6] shadow-[0_18px_30px_-18px_rgb(79_111_85/0.65)]";

/** Xanh cỏ pastel, hồng phấn và cát, điểm vàng đồng. Họa tiết là đường đồng mức mà người chơi golf dùng để đọc mặt cỏ. */
export const doiXanhTheme: TemplateTheme = {
  page: "bg-[#FAF9F2] text-[#26402F]",
  alt: "bg-[#DCEADB] text-[#26402F]",
  heading: "font-fraunces font-light",
  title: "text-center text-[36px] leading-[1.2]",
  accent: "text-[#3A6549]",
  altAccent: "text-[#2F5A3F]",
  line: "border-[#B9D3B6]",
  button: "rounded-full",
  submit: "bg-[#2F5A3F] text-white",
  edge: {
    svg: '<path d="M0 46V34C96 6 214 4 318 34C404 2 506 0 600 20V46Z"/>',
    width: 600, height: 46, centered: true, trim: "#B8934E", rim: 2, fill: { page: "#FAF9F2", alt: "#DCEADB" },
  },
  pattern: { svg: '<path d="M148 130C149 135 147 142 144 146C141 150 136 152 132 154C128 156 124 156 120 156C116 156 112 154 109 152C106 150 103 146 101 142C99 139 98 135 97 130C96 125 94 119 96 114C97 109 102 103 106 102C110 100 116 102 120 104C124 106 126 110 129 112C132 114 136 115 139 118C142 121 147 125 148 130ZM175 130C177 139 173 154 168 162C163 170 152 175 144 178C136 181 128 182 120 182C112 181 104 179 98 175C91 170 86 162 82 155C78 148 75 139 73 130C72 121 69 107 72 98C75 89 83 77 92 73C100 70 112 75 120 78C128 82 132 90 138 94C144 99 151 99 158 105C164 111 174 121 175 130ZM203 130C206 144 200 166 192 178C184 190 168 197 156 202C144 207 132 209 120 208C108 207 96 203 86 197C77 190 70 179 64 167C58 156 53 144 50 130C47 116 43 96 48 82C52 68 65 50 77 45C89 40 108 47 120 52C132 58 138 69 147 76C156 83 167 84 176 93C186 102 200 116 203 130ZM231 130C234 149 227 178 216 194C206 210 184 220 168 226C152 233 136 235 120 234C104 232 88 228 75 219C63 210 53 195 45 180C37 165 30 149 27 130C23 111 18 85 24 66C30 47 47 23 63 17C79 10 104 20 120 26C136 33 144 49 156 58C169 67 183 68 195 80C208 92 227 111 231 130ZM305 350C304 354 300 359 298 362C295 364 291 364 288 366C285 367 283 369 280 370C277 371 273 373 269 371C266 370 262 367 260 363C259 359 259 354 259 350C259 346 260 342 262 338C264 335 267 332 270 331C273 330 277 330 280 330C283 331 286 331 289 332C292 333 297 334 300 337C302 340 305 346 305 350ZM332 350C331 359 323 369 317 375C311 380 303 380 296 383C290 385 286 389 280 391C274 393 264 397 257 395C251 393 243 385 239 377C235 370 235 359 236 350C236 341 239 332 243 325C247 319 254 313 260 310C266 307 274 308 280 309C286 309 292 310 299 313C306 315 316 316 321 323C327 329 333 341 332 350ZM359 350C358 363 345 379 336 387C327 396 314 395 305 400C296 404 290 410 280 413C270 416 256 422 246 419C235 415 223 403 217 392C212 380 211 363 212 350C214 337 218 323 224 313C230 302 240 293 249 289C259 285 270 286 280 287C290 288 298 289 309 293C319 297 334 299 343 308C351 318 360 337 359 350Z" fill="none" stroke="#000" stroke-width="1.3"/>', width: 390, height: 470, page: "#8FB39130", alt: "#FFFFFF66" },
  reveal: "putt",
  families: {
    grid: "flex flex-col gap-12 px-2",
    card: "relative pt-1 pb-3 pl-7 text-left before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-full before:bg-[linear-gradient(90deg,#9A7636,#F0DDAE_50%,#A9823F)] after:absolute after:-bottom-1.5 after:-left-3 after:h-2 after:w-7 after:rounded-[50%] after:bg-[#5F8064]/50",
    side: "mb-3 -ml-7 w-fit bg-[linear-gradient(90deg,#EBB0A4,#F8D5CC_45%,#F2C2B7)] py-3 pr-20 pl-8 text-[24px] leading-tight text-[#4A2019] [clip-path:polygon(4px_0,100%_50%,4px_100%)]",
    name: "text-[32px] text-[#2F5A3F]",
  },
  events: {
    list: "flex flex-col gap-9",
    card: "overflow-hidden rounded-[22px] bg-white pb-7 text-center shadow-[0_0_0_1.5px_#CDB27C,0_24px_38px_-26px_rgb(38_64_47/0.7)]",
    head: `flex flex-col items-center gap-3 px-5 pt-6 pb-6 ${mown}`,
    name: "text-[31px]",
    when: "mb-5 grid grid-cols-[1fr_1.45fr] items-center border-y border-[#CDB27C] *:px-2 *:py-5 *:last:border-l *:last:border-[#CDB27C] *:only:col-span-2 *:only:border-l-0",
    time: "text-[40px] text-[#9A4B40]",
    place: "px-5",
  },
  album: {
    grid: "grid grid-cols-2 items-start gap-x-3.5 gap-y-5 px-4 [&>*:nth-child(even)]:mt-7 [&>*:nth-child(even)]:-mb-7",
    item: `overflow-hidden rounded-[52%_48%_44%_56%/24%_32%_26%_30%] p-2 ${sand} [&_img]:rounded-[52%_48%_44%_56%/24%_32%_26%_30%]`,
    wide: `col-span-2 overflow-hidden rounded-[46%_54%_42%_58%/13%_18%_15%_19%] p-2.5 ${sand} [&_img]:rounded-[46%_54%_42%_58%/13%_18%_15%_19%]`,
    image: "aspect-[4/5]",
    wideImage: "max-h-[600px]",
  },
  schedule: "",
  timeline: { layout: "shots", line: "border-[#B8934E]" },
  opening: { text: "pt-[52vh] text-[#26402F]", button: "bg-[#2F5A3F] text-white" },
  badge: { bride: "bg-[#F8DCD3] text-[#5A261D]", groom: "bg-[#2F5A3F] text-white", both: "bg-[#F4E5C6] text-[#4A3812]" },
};
