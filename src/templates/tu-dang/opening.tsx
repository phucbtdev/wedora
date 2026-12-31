import Image from "next/image";
import type { CSSProperties } from "react";
import raceme from "./raceme.svg";

// Năm dải rèm hoa: chùm ở hai bên dài hơn, và dải giữa kéo lên trước.
const strips = [{ drop: "-1vh", wait: "0.36s" }, { drop: "-10vh", wait: "0.18s" }, { drop: "-17vh", wait: "0s" }, { drop: "-10vh", wait: "0.18s" }, { drop: "-1vh", wait: "0.36s" }];

/** Rèm hoa tử đằng. Bấm mở thì từng dải rèm kéo lên, từ giữa ra hai bên. */
export const TuDangOpening = () => (
  <>
    {strips.map(({ drop, wait }, i) => (
      <div key={i} className="opening-strip absolute top-0 h-[108%] bg-[linear-gradient(#DCCBF5,#F3ECFC_45%,#E3D5F7)] shadow-[0_0_14px_rgb(75_47_120/0.18)] [border-radius:0_0_50%_50%/0_0_5vh_5vh]" style={{ left: `${i * 20}%`, width: "calc(20% + 1px)", "--wait": wait } as CSSProperties}>
        <Image src={raceme} alt="" loading="eager" unoptimized className="absolute left-1/2 h-[46vh] w-auto max-w-none -translate-x-1/2" style={{ top: drop }} />
      </div>
    ))}
  </>
);
