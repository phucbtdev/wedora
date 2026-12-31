import type { CSSProperties } from "react";

// Bốn vạt giấy gấp vào giữa, gặp nhau ở con dấu. Mỗi vạt mở quay quanh cạnh ngoài của nó; vạt dưới nằm trên cùng.
const flaps = [
  { shape: "polygon(0 0,100% 0,50% 24vh)", from: "50% 0", turn: "1 0 0", to: "105deg", wait: "0.55s", tone: "bg-[linear-gradient(#E9EDF2,#F7F8FA_26vh)]" },
  { shape: "polygon(0 0,50% 24vh,0 100%)", from: "0 50%", turn: "0 1 0", to: "-105deg", wait: "0.4s", tone: "bg-[linear-gradient(90deg,#F7F8FA,#E3E8EF_50%)]" },
  { shape: "polygon(100% 0,50% 24vh,100% 100%)", from: "100% 50%", turn: "0 1 0", to: "105deg", wait: "0.4s", tone: "bg-[linear-gradient(270deg,#F7F8FA,#E3E8EF_50%)]" },
  { shape: "polygon(0 100%,50% 24vh,100% 100%)", from: "50% 100%", turn: "1 0 0", to: "-105deg", wait: "0.2s", tone: "bg-[linear-gradient(#FFFFFF_24vh,#F4F6F9)]" },
];
const half = "M0 -58C14 -64 22 -52 34 -50C48 -48 48 -34 54 -24C62 -12 56 0 58 12C58 26 44 30 38 40C30 52 14 50 0 58L6 34L-7 14L7 -8L-5 -32Z";

/** Thư gấp bốn vạt, niêm bằng sáp xanh hoàng gia; bấm mở thì dấu sáp vỡ đôi rồi từng vạt giấy mở ra. */
export const ThienNgaOpening = () => (
  <>
    {flaps.map(({ shape, from, turn, to, wait, tone }) => (
      <div key={shape} className="opening-unfold absolute inset-0 drop-shadow-[0_0_7px_rgb(29_43_83/0.28)]" style={{ transformOrigin: from, "--turn": `${turn} ${to}`, "--wait": wait } as CSSProperties}>
        <div className={`size-full ${tone}`} style={{ clipPath: shape }} />
      </div>
    ))}
    <svg viewBox="-80 -80 160 160" className="absolute top-[24vh] left-1/2 -mt-[88px] -ml-[88px] size-44 overflow-visible drop-shadow-[0_5px_8px_rgb(19_28_58/0.45)]">
      {[1, -1].map((side) => (
        <g key={side} className={side > 0 ? "opening-crack-right" : "opening-crack-left"}>
          <path d={side > 0 ? half : "M0 -58C-16 -62 -26 -54 -34 -48C-48 -46 -50 -32 -56 -20C-62 -8 -54 2 -58 16C-56 30 -42 34 -34 44C-24 54 -12 50 0 58L6 34L-7 14L7 -8L-5 -32Z"} fill="#26366A" />
          <path d={side > 0 ? "M0 -43A43 43 0 0 1 0 43" : "M0 -43A43 43 0 0 0 0 43"} fill="none" stroke="#131C3A" strokeWidth="5" />
          <path d={side > 0 ? "M0 -45A45 45 0 0 1 0 45" : "M0 -45A45 45 0 0 0 0 45"} fill="none" stroke="#5C72B5" strokeWidth="1.500" />
          <path d="M0 -24L8 -8L25 -19L20 12H0M0 18H20" transform={`scale(${side} 1)`} fill="none" stroke="#F0D998" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={side * 25} cy="-23" r="3.500" fill="#F0D998" />
        </g>
      ))}
    </svg>
  </>
);
