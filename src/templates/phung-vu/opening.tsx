import Image from "next/image";
import type { CSSProperties } from "react";
import bird from "./bird.svg";

const velvet = "bg-[radial-gradient(95%_70%_at_62%_18%,#8C1A2C,#5E0D1B_45%,#38050E)]";

/** Bấm mở thì phượng vút lên góc phải, màn nhung mở theo một đường chéo viền vàng sau lưng nó. */
export const PhungVuOpening = () => (
  <>
    <div className="opening-wipe absolute inset-0" style={{ "--wait": "0.25s" } as CSSProperties}><div className="size-full bg-[linear-gradient(135deg,#FBEBC2,#C3913F_40%,#F3D693_60%,#8F6328)]" /></div>
    <div className="opening-wipe absolute inset-0" style={{ "--wait": "0.15s" } as CSSProperties}><div className={`size-full ${velvet}`} /></div>
    <div className="absolute inset-x-0 top-[7.500vh] flex justify-center">
      <Image src={bird} alt="" loading="eager" unoptimized className="opening-soar h-[46vh] max-h-[460px] w-auto max-w-none" />
    </div>
  </>
);
