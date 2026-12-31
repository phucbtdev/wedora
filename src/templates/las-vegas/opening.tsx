import type { CSSProperties } from "react";

const heart = "M0 26C-34 3 -31 -23 -15 -24C-6.5 -24.5 -1.7 -19 0 -13.700C1.7 -19 6.5 -24.5 15 -24C31 -23 34 3 0 26Z";
const SYMBOLS = [
  <path key="tim" d={heart} fill="#FF4FA8" />,
  <path key="ro" d="M0 -28L22 0L0 28L-22 0Z" fill="#4FE8FF" />,
  <path key="sao" d="M0 -28L7 -9H27L11 3L17 23L0 11L-17 23L-11 3L-27 -9H-7Z" fill="#FFD84F" />,
];

/** Một ô quay: dừng ở hình thứ `start`, khi mở thì cuộn lên tới trái tim. */
const Reel = ({ start }: { start: number }) => (
  <div className="relative h-[17vh] overflow-hidden rounded-xl bg-[#FFF6D6] shadow-[inset_0_10px_18px_rgb(28_11_58/0.45),inset_0_-10px_18px_rgb(28_11_58/0.45)]">
    <div className="opening-reel" style={{ "--wait": `${start * 0.12}s` } as CSSProperties}>
      {Array.from({ length: 4 }, (_, i) => <svg key={i} viewBox="-44 -44 88 88" className="block h-[17vh] w-full">{SYMBOLS[i === 3 ? 0 : (start + i) % 3]}</svg>)}
    </div>
  </div>
);

/** Máy quay số: ba ô dừng ở ba trái tim, rồi màn che thu lại quanh ô giữa. */
export const LasVegasOpening = () => (
  <div className="opening-iris absolute inset-0 bg-[#1C0B3A]">
    <div className="absolute inset-0 bg-[repeating-conic-gradient(from_0deg_at_50%_25vh,#2F1262_0_9deg,transparent_9deg_18deg)]" />
    <div className="absolute inset-x-0 top-[13vh] mx-auto w-[min(330px,86%)] rounded-[28px] border-4 border-[#FF4FA8] bg-[#7E0F5E] p-4 shadow-[0_0_30px_#FF4FA8]">
      <div className="absolute inset-1 rounded-[22px] border-4 border-dotted border-[#FFD84F]" />
      <div className="relative grid grid-cols-3 gap-2.5"><Reel start={1} /><Reel start={2} /><Reel start={0} /></div>
    </div>
  </div>
);
