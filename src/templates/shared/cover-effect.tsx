import type { CSSProperties, ReactNode } from "react";

/** Mỗi mẫu một loại, không dùng chung: giấy vàng, đốm sáng, bướm, hoa giấy, bọt nước, lá nét mực, lông vũ, mảnh kính, pháo hoa, sao vàng, chất bài, bóng bay, cánh hoa giấy, cẩm tú cầu và ruy băng, anh đào. */
export type CoverEffectStyle = { kind: "confetti" | "glow" | "butterflies" | "flowers" | "bubbles" | "leaves" | "feathers" | "glass" | "fireworks" | "stars" | "suits" | "balloons" | "petals" | "florets" | "sakura"; colors: string[] };
type Kind = CoverEffectStyle["kind"];

const wing = "M20 18C14 2 1 0 1 9C1 17 10 19 20 18ZM20 19C10 19 4 24 7 30C10 35 18 29 20 19Z";
const petal = "M20 20C6 14 9 2 20 1C31 2 34 14 20 20Z";
const shards = ["M20 2L33 18L22 38L7 20Z", "M8 6L34 12L18 37Z", "M12 4H30L36 22L20 37L5 24Z"];
const suits = ["M20 37C2 24 4 6 12 5C16.5 4.6 19 8 20 11C21 8 23.5 4.6 28 5C36 6 38 24 20 37Z", "M20 2L34 20L20 38L6 20Z", "M20 2C34 13 38 27 28 28C24 28.4 21.5 26 20 23C18.5 26 16 28.4 12 28C2 27 6 13 20 2ZM20 23V37M14 37H26"];
const star = "M20 2C21 15 25 19 38 20C25 21 21 25 20 38C19 25 15 21 2 20C15 19 19 15 20 2Z";

const Svg = ({ size, className = "", children }: { size: number; className?: string; children: ReactNode }) => <svg width={size} height={size} viewBox="0 0 40 40" className={`block ${className}`}>{children}</svg>;

const spin = "animate-effect-spin";
const shapes: Record<Kind, (i: number) => ReactNode> = {
  confetti: (i) => (i % 3 ? <span className={`block h-4 w-2 bg-current ${spin}`} /> : <Svg size={20} className={spin}><path fillRule="evenodd" fill="currentColor" d="M20 2A18 18 0 1 0 20 38A18 18 0 1 0 20 2ZM13 13H27V27H13Z" /></Svg>),
  glow: (i) => (i % 2 ? <span className="block size-2.5 animate-effect-twinkle rounded-full bg-current shadow-[0_0_14px_5px_currentColor]" /> : <Svg size={22} className="animate-effect-twinkle"><path d={star} fill="currentColor" /></Svg>),
  butterflies: (i) => <Svg size={34 + (i % 3) * 8} className="animate-effect-flap"><path d={wing} fill="currentColor" /><path d={wing} fill="currentColor" transform="matrix(-1 0 0 1 40 0)" /><path d="M20 12V30M20 13L16 6M20 13L24 6" stroke="#1F3D29" strokeWidth="1.8" strokeLinecap="round" fill="none" /></Svg>,
  flowers: (i) => <Svg size={20 + (i % 3) * 5} className={spin}>{[0, 120, 240].map((t) => <path key={t} d={petal} fill="currentColor" transform={`rotate(${t} 20 20)`} />)}<circle cx="20" cy="20" r="3" fill="#FFF6E0" /></Svg>,
  bubbles: (i) => <Svg size={12 + (i % 4) * 7}><circle cx="20" cy="20" r="17.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.5" /><path d="M10 17A11 11 0 0 1 17 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" /></Svg>,
  leaves: (i) => <Svg size={22 + (i % 3) * 6} className={spin}><path d="M20 38C6 28 6 12 20 2C34 12 34 28 20 38ZM20 38V10M20 20L13 14M20 20L27 14M20 29L12 22M20 29L28 22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></Svg>,
  feathers: (i) => <Svg size={30 + (i % 3) * 8} className={spin}><path d="M35 3C20 3 8 12 7 29C20 30 32 21 35 3Z" fill="currentColor" /><path d="M31 8C22 16 12 24 3 38M24 14L15 13M19 19L9 20M27 11L27 20M20 18L20 26" stroke="#94702B" strokeOpacity="0.55" strokeWidth="1.4" strokeLinecap="round" fill="none" /></Svg>,
  glass: (i) => <Svg size={20 + (i % 3) * 6} className={spin}><path d={shards[i % 3]} fill="currentColor" stroke="#0B0B20" strokeWidth="2.4" strokeLinejoin="round" /><path d="M16 12L13 20" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="2.4" strokeLinecap="round" /></Svg>,
  fireworks: (i) => <Svg size={58 + (i % 3) * 28}>{Array.from({ length: 12 }, (_, k) => <path key={k} d={k % 2 ? "M20 13V7" : "M20 12V2"} stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" transform={`rotate(${k * 30} 20 20)`} />)}</Svg>,
  stars: (i) => <Svg size={18 + (i % 4) * 6} className={spin}><path d="M20 2L25 15H38L27.5 23L31.5 36L20 28L8.5 36L12.5 23L2 15H15Z" fill="currentColor" /><path d="M20 2V21L2 15H15ZM38 15L20 21L31.5 36L27.5 23ZM8.5 36L20 21V28Z" fill="#6E4A0C" fillOpacity="0.28" /></Svg>,
  suits: (i) => <Svg size={24 + (i % 3) * 6} className="overflow-visible"><path d={suits[i % 3]} fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="8" strokeLinejoin="round" /><path d={suits[i % 3]} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" /></Svg>,
  balloons: (i) => <svg width={30 + (i % 3) * 8} height={(30 + (i % 3) * 8) * 2} viewBox="0 0 40 80" className="block"><path d="M20 38C16 50 25 58 20 78" fill="none" stroke="#B01E5C" strokeOpacity="0.6" strokeWidth="1.4" /><path d="M20 38C2 25 3 5 13 4C17 4 19 7 20 10C21 7 23 4 27 4C37 5 38 25 20 38Z" fill="currentColor" /><path d="M9 14C9 10 11 8 14 8" fill="none" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="2.6" strokeLinecap="round" /></svg>,
  petals: (i) => <Svg size={24 + (i % 4) * 7} className={spin}><path d="M20 38C7 32 4 14 13 5C16 2 18 4 20 6C23 3 27 2 30 6C37 16 33 32 20 38Z" fill="currentColor" stroke="#B9AD9B" strokeWidth="1.4" strokeLinejoin="round" /><path d="M20 36C16 27 15 18 17 11M20 36C24 28 26 21 25 13" fill="none" stroke="#B9AD9B" strokeOpacity="0.7" strokeWidth="1.2" strokeLinecap="round" /></Svg>,
  florets: (i) => (i % 3 ? <Svg size={20 + (i % 4) * 5} className={spin}>{[0, 90, 180, 270].map((t) => <path key={t} d="M20 20C6 17 5 3 13 1C17 0 19 1 20 2C21 1 23 0 27 1C35 3 34 17 20 20Z" fill="currentColor" stroke="#5F86BD" strokeOpacity="0.6" strokeWidth="1" transform={`rotate(${t} 20 20)`} />)}<circle cx="20" cy="20" r="3.4" fill="#FFFFFF" /></Svg> : <Svg size={38} className={spin}><path d="M8 3C26 7 28 13 16 18C4 23 8 30 30 37" fill="none" stroke="#5F86BD" strokeOpacity="0.5" strokeWidth="6.6" /><path d="M8 3C26 7 28 13 16 18C4 23 8 30 30 37" fill="none" stroke="#DCEBFA" strokeWidth="5" /></Svg>),
  sakura: (i) => (i % 3 ? <Svg size={15 + (i % 4) * 4} className={spin}><path d="M20 38C4 28 4 10 15 3L20 10L25 3C36 10 36 28 20 38Z" fill="currentColor" stroke="#D9738F" strokeOpacity="0.6" strokeWidth="1.2" /></Svg> : <Svg size={24 + (i % 4) * 4} className={spin}>{[0, 72, 144, 216, 288].map((t) => <path key={t} d="M20 20C10 16 7 6 13 1C15 0 17 0 18.500 1.500L20 3.500L21.500 1.500C23 0 25 0 27 1C33 6 30 16 20 20Z" fill="currentColor" stroke="#D9738F" strokeOpacity="0.6" strokeWidth="0.8" transform={`rotate(${t} 20 20)`} />)}<circle cx="20" cy="20" r="3.6" fill="#A63D62" /></Svg>),
};

const paths: Record<Kind, string> = { confetti: "animate-effect-fall", flowers: "animate-effect-fall", leaves: "animate-effect-fall", glow: "animate-effect-rise", bubbles: "animate-effect-rise", butterflies: "animate-effect-flutter", feathers: "animate-effect-fall", glass: "animate-effect-fall", fireworks: "animate-effect-burst", stars: "animate-effect-fall", suits: "animate-effect-rise", balloons: "animate-effect-rise", petals: "animate-effect-fall", florets: "animate-effect-fall", sakura: "animate-effect-fall" };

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
          {Array.from({ length: kind === "butterflies" ? 9 : 18 }, (_, i) => {
            // Vị trí tính theo số thứ tự, không ngẫu nhiên, để máy chủ và trình duyệt vẽ giống nhau.
            const duration = 10 + ((i * 5) % 7);
            const flying = kind === "butterflies";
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
            return <span key={i} className={`absolute opacity-0 ${still ? "" : "inset-y-0"} ${kind === "butterflies" ? "animate-effect-rise" : paths[kind]}`} style={style}>{shapes[kind](0)}</span>;
          })}
        </div>
      </div>
    </>
  );
}
