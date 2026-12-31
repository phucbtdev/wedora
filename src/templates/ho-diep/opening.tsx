import Image from "next/image";
import bough from "./bough.svg";
import slab from "./slab.svg";

const upper = "polygon(0 0,100% 0,100% 25%,83% 30%,70% 27%,54% 34%,40% 31%,24% 38%,12% 36%,0 40%)";
const lower = "polygon(0 100%,100% 100%,100% 25%,83% 30%,70% 27%,54% 34%,40% 31%,24% 38%,12% 36%,0 40%)";

/** Phiến cẩm thạch nứt chéo, vết nứt gắn vàng. Bấm mở thì hai nửa phiến đá trượt ra theo đường nứt. */
export const HoDiepOpening = () => (
  <>
    {[lower, upper].map((shape, i) => (
      <div key={shape} className={`absolute inset-0 drop-shadow-[0_0_10px_rgb(42_39_35/0.35)] ${i ? "opening-split-up" : "opening-split-down"}`}>
        <div className="size-full bg-[#F7F6F4]" style={{ clipPath: shape }}><Image src={slab} alt="" loading="eager" unoptimized className="size-full object-cover" /></div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" className="absolute inset-0 size-full"><path d="M100 25L83 30L70 27L54 34L40 31L24 38L12 36L0 40" stroke="#C9A24E" strokeWidth="4" vectorEffect="non-scaling-stroke" /></svg>
        {i > 0 && <Image src={bough} alt="" loading="eager" unoptimized className="absolute top-[7vh] right-0 h-[34vh] max-h-[330px] w-auto max-w-none" />}
      </div>
    ))}
  </>
);
