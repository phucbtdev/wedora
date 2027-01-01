import type { CSSProperties, ReactNode } from "react";

/** Mỗi mẫu một loại, không dùng chung: giấy vàng, đốm sáng, bướm, bọt nước, lá nét mực, lông vũ, pháo hoa, cánh hoa giấy, cẩm tú cầu và ruy băng, anh đào, vàng lá, chim Lạc, hạt bồ công anh, pha lê, tia kim tuyến, nhẫn, lông phượng, ngọc trai, cỏ bốn lá, đèn trời, hoa lan và bụi vàng, vành cung bạch kim. */
export type CoverEffectStyle = { kind: "confetti" | "glow" | "butterflies" | "bubbles" | "leaves" | "feathers" | "fireworks" | "petals" | "florets" | "sakura" | "foil" | "birds" | "seeds" | "crystals" | "sparkles" | "rings" | "swirls" | "pearls" | "clovers" | "lanterns" | "orchids" | "arcs"; colors: string[] };
type Kind = CoverEffectStyle["kind"];

const wing = "M20 18C14 2 1 0 1 9C1 17 10 19 20 18ZM20 19C10 19 4 24 7 30C10 35 18 29 20 19Z";
const flakes = ["M4 12L16 3L27 9L36 6L33 22L37 32L22 30L12 37L9 24L2 20Z", "M10 4L24 8L37 16L28 25L30 36L16 31L4 34L9 20Z", "M3 6L19 10L30 2L34 16L25 24L31 33L14 36L12 25L4 21Z"];
const star = "M20 2C21 15 25 19 38 20C25 21 21 25 20 38C19 25 15 21 2 20C15 19 19 15 20 2Z";

const Svg = ({ size, className = "", children }: { size: number; className?: string; children: ReactNode }) => <svg width={size} height={size} viewBox="0 0 40 40" className={`block ${className}`}>{children}</svg>;

const spin = "animate-effect-spin";
const shapes: Record<Kind, (i: number) => ReactNode> = {
  confetti: (i) => (i % 3 ? <span className={`block h-4 w-2 bg-current ${spin}`} /> : <Svg size={20} className={spin}><path fillRule="evenodd" fill="currentColor" d="M20 2A18 18 0 1 0 20 38A18 18 0 1 0 20 2ZM13 13H27V27H13Z" /></Svg>),
  glow: (i) => (i % 2 ? <span className="block size-2.5 animate-effect-twinkle rounded-full bg-current shadow-[0_0_14px_5px_currentColor]" /> : <Svg size={22} className="animate-effect-twinkle"><path d={star} fill="currentColor" /></Svg>),
  butterflies: (i) => <Svg size={34 + (i % 3) * 8} className="animate-effect-flap"><path d={wing} fill="currentColor" /><path d={wing} fill="currentColor" transform="matrix(-1 0 0 1 40 0)" /><path d="M20 12V30M20 13L16 6M20 13L24 6" stroke="#1F3D29" strokeWidth="1.8" strokeLinecap="round" fill="none" /></Svg>,
  bubbles: (i) => <Svg size={12 + (i % 4) * 7}><circle cx="20" cy="20" r="17.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.5" /><path d="M10 17A11 11 0 0 1 17 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" /></Svg>,
  leaves: (i) => <Svg size={22 + (i % 3) * 6} className={spin}><path d="M20 38C6 28 6 12 20 2C34 12 34 28 20 38ZM20 38V10M20 20L13 14M20 20L27 14M20 29L12 22M20 29L28 22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></Svg>,
  feathers: (i) => <Svg size={30 + (i % 3) * 8} className={spin}><path d="M35 3C20 3 8 12 7 29C20 30 32 21 35 3Z" fill="currentColor" /><path d="M31 8C22 16 12 24 3 38M24 14L15 13M19 19L9 20M27 11L27 20M20 18L20 26" stroke="#94702B" strokeOpacity="0.55" strokeWidth="1.4" strokeLinecap="round" fill="none" /></Svg>,
  fireworks: (i) => <Svg size={58 + (i % 3) * 28}>{Array.from({ length: 12 }, (_, k) => <path key={k} d={k % 2 ? "M20 13V7" : "M20 12V2"} stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" transform={`rotate(${k * 30} 20 20)`} />)}</Svg>,
  petals: (i) => <Svg size={24 + (i % 4) * 7} className={spin}><path d="M20 38C7 32 4 14 13 5C16 2 18 4 20 6C23 3 27 2 30 6C37 16 33 32 20 38Z" fill="currentColor" stroke="#B9AD9B" strokeWidth="1.4" strokeLinejoin="round" /><path d="M20 36C16 27 15 18 17 11M20 36C24 28 26 21 25 13" fill="none" stroke="#B9AD9B" strokeOpacity="0.7" strokeWidth="1.2" strokeLinecap="round" /></Svg>,
  florets: (i) => (i % 3 ? <Svg size={20 + (i % 4) * 5} className={spin}>{[0, 90, 180, 270].map((t) => <path key={t} d="M20 20C6 17 5 3 13 1C17 0 19 1 20 2C21 1 23 0 27 1C35 3 34 17 20 20Z" fill="currentColor" stroke="#5F86BD" strokeOpacity="0.6" strokeWidth="1" transform={`rotate(${t} 20 20)`} />)}<circle cx="20" cy="20" r="3.4" fill="#FFFFFF" /></Svg> : <Svg size={38} className={spin}><path d="M8 3C26 7 28 13 16 18C4 23 8 30 30 37" fill="none" stroke="#5F86BD" strokeOpacity="0.5" strokeWidth="6.6" /><path d="M8 3C26 7 28 13 16 18C4 23 8 30 30 37" fill="none" stroke="#DCEBFA" strokeWidth="5" /></Svg>),
  sakura: (i) => (i % 3 ? <Svg size={15 + (i % 4) * 4} className={spin}><path d="M20 38C4 28 4 10 15 3L20 10L25 3C36 10 36 28 20 38Z" fill="currentColor" stroke="#D9738F" strokeOpacity="0.6" strokeWidth="1.2" /></Svg> : <Svg size={24 + (i % 4) * 4} className={spin}>{[0, 72, 144, 216, 288].map((t) => <path key={t} d="M20 20C10 16 7 6 13 1C15 0 17 0 18.500 1.500L20 3.500L21.500 1.500C23 0 25 0 27 1C33 6 30 16 20 20Z" fill="currentColor" stroke="#D9738F" strokeOpacity="0.6" strokeWidth="0.8" transform={`rotate(${t} 20 20)`} />)}<circle cx="20" cy="20" r="3.6" fill="#A63D62" /></Svg>),
  foil: (i) => <Svg size={9 + (i % 5) * 4} className={spin}><path d={flakes[i % 3]} fill="currentColor" /><path d={flakes[(i + 1) % 3]} fill="#FFF6D6" fillOpacity="0.75" transform="translate(9 9) scale(0.5)" /></Svg>,
  birds: (i) => <svg width={44 + (i % 3) * 12} viewBox="-48 -28 96 54" className="block"><path d="M46 -1L20 -5C14 -10 6 -9 2 -5L-8 -4C-14 -14 -22 -22 -34 -26C-30 -16 -26 -10 -20 -4L-46 -2L-24 2L-44 8L-18 5C-22 12 -24 18 -34 24C-20 22 -12 14 -6 6L8 5C14 5 18 2 21 0ZM10 -8C4 -14 -4 -16 -12 -15C-6 -12 -2 -9 2 -6Z" fill="currentColor" /></svg>,
  seeds: (i) => <Svg size={26 + (i % 4) * 8}><path d="M20 22V36M20 22L6 10M20 22L12 5M20 22V3M20 22L28 5M20 22L34 10M20 22L3 17M20 22L37 17" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /><path d="M20 31C22 34 22 37 20 39C18 37 18 34 20 31Z" fill="#94703A" />{[[6, 10], [12, 5], [20, 3], [28, 5], [34, 10], [3, 17], [37, 17]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" fill="currentColor" />)}</Svg>,
  crystals: (i) => <Svg size={14 + (i % 4) * 5} className={spin}><path d="M12 5H28L38 16L20 38L2 16Z" fill="currentColor" fillOpacity="0.35" /><path d="M12 5L14 16L20 38L26 16L28 5M2 16H38M14 16L20 5L26 16" fill="none" stroke="#FFFFFF" strokeWidth="1.2" /><path d="M12 5H28L38 16L20 38L2 16Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M2 16L12 5L14 16Z" fill="#FFFFFF" /></Svg>,
  sparkles: (i) => <Svg size={14 + (i % 4) * 7} className="animate-effect-twinkle"><path d="M20 1C21 15 25 19 39 20C25 21 21 25 20 39C19 25 15 21 1 20C15 19 19 15 20 1Z" fill="currentColor" /><path d="M20 12L23 20L20 28L17 20Z" fill="#FFF8E1" /></Svg>,
  rings: (i) => <Svg size={26 + (i % 4) * 7} className={spin}><g fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="14" cy="20" r="11" /><circle cx="26" cy="20" r="11" /></g></Svg>,
  swirls: (i) => <Svg size={26 + (i % 4) * 8} className={spin}><path d="M3 9C8 28 24 36 37 24C25 31 12 24 3 9Z" fill="currentColor" />{i % 2 === 0 && <path d="M12 5C15 16 24 21 32 15C24 18 17 13 12 5Z" fill="currentColor" />}</Svg>,
  arcs: (i) => (i % 3 === 2 ? <Svg size={10 + (i % 4) * 4}><circle cx="20" cy="20" r="18" fill="currentColor" /><circle cx="17" cy="16" r="11" fill="#FFFFFF" fillOpacity="0.75" /></Svg> : <Svg size={28 + (i % 4) * 9} className={spin}><path d="M5 30A19 19 0 0 1 35 8C22 8 10 16 5 30Z" fill="currentColor" /><path d="M7 26A19 19 0 0 1 30 8.500" fill="none" stroke="#FFFFFF" strokeWidth="1.300" strokeLinecap="round" /></Svg>),
  orchids: (i) => (i % 3 === 1 ? <Svg size={12 + (i % 4) * 3} className="animate-effect-twinkle"><path d="M20 3L37 20L20 37L3 20Z" fill="#E3BE6C" /><path d="M20 3L26 20L20 37L14 20Z" fill="#FFF1C9" /></Svg> : <Svg size={24 + (i % 4) * 6} className={spin}><g fill="currentColor" stroke="#C99A45" strokeWidth="1">{[0, 128, 232].map((turn) => <path key={turn} d="M20 20C14 14 14 6 20 2C26 6 26 14 20 20Z" transform={`rotate(${turn} 20 20)`} />)}<path d="M20 20C22 9 34 6 38 13C40 20 32 27 20 20Z" /><path d="M20 20C18 9 6 6 2 13C0 20 8 27 20 20Z" /></g><path d="M20 20C15 22 16 29 20 31C24 29 25 22 20 20Z" fill="#EFC558" /></Svg>),
  lanterns: (i) => <Svg size={24 + (i % 4) * 8}><ellipse cx="20" cy="33" rx="14" ry="6" fill="#FFD27A" opacity="0.45" /><path d="M9 11C9 4 31 4 31 11L28 32H12Z" fill="currentColor" /><path d="M14 9C15 6 25 6 26 9L24.500 32H15.500Z" fill="#FFE9B8" opacity="0.5" /><path d="M12 32H28" stroke="#8A4A12" strokeWidth="1.600" /><circle cx="20" cy="31" r="2.400" fill="#FFF8E1" /></Svg>,
  clovers: (i) => <Svg size={20 + (i % 4) * 6} className={spin}><g fill="currentColor">{[45, 135, 225, 315].map((turn) => <path key={turn} d="M20 19C15 17 11.500 12 12.500 7.500C13.500 4 18 3.500 20 6C22 3.500 26.500 4 27.500 7.500C28.500 12 25 17 20 19Z" transform={`rotate(${turn} 20 20)`} />)}</g><path d="M20 20C22 27 21 32 17 37" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></Svg>,
  pearls: (i) => <Svg size={12 + (i % 5) * 5}><circle cx="20" cy="20" r="18" fill="currentColor" /><circle cx="18.5" cy="18" r="14" fill="#F8EDE9" /><circle cx="16" cy="15" r="8" fill="#FFFFFF" /></Svg>,
};

const paths: Record<Kind, string> = { arcs: "animate-effect-rise", orchids: "animate-effect-fall", lanterns: "animate-effect-rise", clovers: "animate-effect-fall", pearls: "animate-effect-fall", swirls: "animate-effect-fall", rings: "animate-effect-fall", confetti: "animate-effect-fall", leaves: "animate-effect-fall", glow: "animate-effect-rise", bubbles: "animate-effect-rise", butterflies: "animate-effect-flutter", feathers: "animate-effect-fall", fireworks: "animate-effect-burst", petals: "animate-effect-fall", florets: "animate-effect-fall", sakura: "animate-effect-fall", foil: "animate-effect-fall", birds: "animate-effect-glide", seeds: "animate-effect-rise", crystals: "animate-effect-fall", sparkles: "animate-effect-fall" };

/** Bay ngang màn hình, thay vì rơi xuống hay bay lên. */
const crossing = (kind: Kind) => kind === "butterflies" || kind === "birds";

const layer = "pointer-events-none sticky top-0 h-0 motion-reduce:hidden";
const screen = "absolute inset-x-0 top-0 h-svh max-h-[1000px] overflow-hidden";

/**
 * Hiệu ứng đi theo màn hình suốt chiều dài thiệp, chỉ bằng CSS nên khách không phải tải thêm JavaScript.
 * Lớp chính nằm trên nền nhưng dưới chữ và ảnh. Lớp thứ hai nằm trên cùng nhưng chỉ chạy dọc hai mép,
 * để những phần có thẻ che kín nền vẫn có chuyển động mà không vướng chữ. Cả hai tự dừng sau khoảng bốn phút (`motion.css`).
 */
export function CoverEffect({ kind, colors }: CoverEffectStyle) {
  return (
    <>
      <div aria-hidden="true" className={`${layer} z-[1]`}>
        <div data-cover-effect={kind} className={screen}>
          {Array.from({ length: crossing(kind) ? 9 : 18 }, (_, i) => {
            // Vị trí tính theo số thứ tự, không ngẫu nhiên, để máy chủ và trình duyệt vẽ giống nhau.
            const duration = 10 + ((i * 5) % 7);
            const flying = crossing(kind);
            // Pháo hoa nở tại chỗ, nên cần cả vị trí dọc.
            const still = kind === "fireworks";
            const style = { [flying ? "top" : "left"]: flying ? `${(i * 31 + 6) % 78}%` : `${(i * 37 + 3) % 96}%`, ...(still && { top: `${(i * 23 + 4) % 84}%` }), color: colors[i % colors.length], animationDuration: `${duration}s`, animationDelay: `${((i * 13) % 18) * 0.6}s`, "--sway": `${((i * 29) % 110) - 55}px` } as CSSProperties;
            return <span key={i} className={`absolute opacity-0 ${flying ? "inset-x-0" : still ? "-ml-8" : "inset-y-0"} ${paths[kind]}`} style={style}>{shapes[kind](i)}</span>;
          })}
        </div>
      </div>
      <div aria-hidden="true" className={`${layer} z-[3]`}>
        <div data-edge-effect="" className={screen}>
          {Array.from({ length: 8 }, (_, i) => {
            const still = kind === "fireworks";
            const style = { [i % 2 ? "right" : "left"]: still ? "-22px" : `${((i * 3) % 5) - 3}%`, ...(still && { top: `${(i * 37 + 8) % 88}%` }), color: colors[i % colors.length], animationDuration: `${12 + ((i * 5) % 7)}s`, animationDelay: `${i * 1.7}s`, "--sway": `${(i % 2 ? -1 : 1) * 10}px` } as CSSProperties;
            return <span key={i} className={`absolute opacity-0 ${still ? "" : "inset-y-0"} ${crossing(kind) ? "animate-effect-rise" : paths[kind]}`} style={style}>{kind === "birds" ? <span className="block -rotate-75">{shapes.birds(0)}</span> : shapes[kind](0)}</span>;
          })}
        </div>
      </div>
    </>
  );
}
