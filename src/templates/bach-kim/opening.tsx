import type { CSSProperties } from "react";
import bouquet from "./bouquet.svg";
import layers from "./layers.json";

const tones = ["#C9D3DD", "#D7DFE7", "#E3E9EE", "#EDF1F5", "#F6F8FA", "#FFFFFF"];
const last = layers.length - 1;

/** Bấm mở thì các lớp trắng lần lượt lao ra ngoài từ lớp gần nhất, như bay xuyên qua đường hầm vào thiệp. */
export const BachKimOpening = () => (
  <svg viewBox="0 0 390 844" className="absolute top-0 left-1/2 h-full w-auto -translate-x-1/2 overflow-visible">
    <circle cx="195" cy="222" r="190" fill="#FFF8EC" className="opening-text" />
    {layers.map((d, i) => (
      <g key={d} className="opening-tunnel" style={{ "--wait": `${(last - i) * 0.07}s` } as CSSProperties}>
        {[18, 11, 5].map((width) => <path key={width} d={d} fill="none" stroke="#3C4654" strokeOpacity="0.07" strokeWidth={width} />)}
        <path d={d} fill={tones[i]} fillRule="evenodd" stroke={i % 3 === 1 ? "#9AA3AE" : "#FFFFFF"} strokeWidth="1.500" />
      </g>
    ))}
    <image href={bouquet.src} x="0" y="16" width="390" height="480" className="opening-tunnel" />
  </svg>
);
