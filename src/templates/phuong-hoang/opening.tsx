import Image from "next/image";
import type { CSSProperties } from "react";
import gate from "./gate.svg";

/** Bức gấm thêu đôi phượng xẻ thành sáu dải. Bấm mở thì các dải trượt so le lên và xuống. */
export const PhuongHoangOpening = () => (
  <>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <div key={i} className={`absolute inset-y-0 w-[16.800%] overflow-hidden bg-[#6B0F1E] ${i % 2 ? "opening-slat-down" : "opening-strip"}`} style={{ left: `${i * 16.667}%`, "--wait": `${0.1 + Math.abs(i - 2.5) * 0.08}s` } as CSSProperties}>
        <Image src={gate} alt="" loading="eager" unoptimized className="absolute top-0 h-full w-[595.300%] max-w-none object-cover object-top" style={{ left: `${i * -99.21}%` }} />
      </div>
    ))}
  </>
);
