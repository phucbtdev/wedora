import type { CSSProperties } from "react";
import bouquet from "./bouquet.svg";
import layers from "./layers.json";

const tones = ["#C9D3DD", "#D7DFE7", "#E3E9EE", "#EDF1F5", "#F6F8FA", "#FFFFFF"];
const last = layers.length - 1;

const frame = "absolute top-0 left-1/2 h-full w-auto -translate-x-1/2 overflow-visible";

/** Bấm mở thì các lớp trắng lần lượt lao ra ngoài từ lớp gần nhất, như bay xuyên qua đường hầm vào thiệp. Mỗi lớp là một thẻ riêng để máy chỉ phóng hình đã vẽ. */
export const BachKimOpening = () => (
  <>
    <svg viewBox="0 0 390 844" className={`opening-text ${frame}`}><circle cx="195" cy="222" r="190" fill="#FFF8EC" /></svg>
    {layers.map((d, i) => (
      <div key={d} className="opening-tunnel absolute inset-0" style={{ "--wait": `${(last - i) * 0.07}s` } as CSSProperties}>
        <svg viewBox="0 0 390 844" className={frame}>
          {[18, 11, 5].map((width) => <path key={width} d={d} fill="none" stroke="#3C4654" strokeOpacity="0.07" strokeWidth={width} />)}
          <path d={d} fill={tones[i]} fillRule="evenodd" stroke={i % 3 === 1 ? "#9AA3AE" : "#FFFFFF"} strokeWidth="1.500" />
        </svg>
      </div>
    ))}
    <div className="opening-tunnel absolute inset-0"><svg viewBox="0 0 390 844" className={frame}><image href={bouquet.src} x="0" y="16" width="390" height="480" /></svg></div>
  </>
);
