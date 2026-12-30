import type { CSSProperties } from "react";
import wall from "./wall.svg";

const COLUMNS = 5;
const ROWS = 6;

/** Bức tường gạch bông: từng viên lật đi theo đường chéo, mảng nền có chữ trượt xuống. */
export const GachBongOpening = () => (
  <>
    <div className="opening-sink absolute inset-x-0 top-[46%] bottom-0 border-t-8 border-[#F0C566] bg-[#143B39]" />
    <div className="absolute inset-x-0 top-0 grid h-[48vh] grid-cols-5 grid-rows-6">
      {Array.from({ length: COLUMNS * ROWS }, (_, i) => (
        <span key={i} className="opening-tile bg-cover bg-center" style={{ backgroundImage: `url(${wall.src})`, "--wait": `${((i % COLUMNS) + Math.floor(i / COLUMNS)) * 0.07}s` } as CSSProperties} />
      ))}
    </div>
  </>
);
