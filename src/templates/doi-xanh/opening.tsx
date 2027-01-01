import Image from "next/image";
import type { CSSProperties } from "react";
import ball from "./ball.svg";
import hill from "./hill.svg";
import pin from "./pin.svg";

/** Cú phát bóng: bấm mở thì bóng bay vút lên trời, rồi trời kéo lên và đồi cỏ hạ xuống. */
export const DoiXanhOpening = () => (
  <>
    <div className="opening-strip absolute inset-0 bg-[linear-gradient(#F6D3CB,#FBE9DD_24%,#FBF6E9_44%)]" style={{ "--wait": "0.45s" } as CSSProperties}>
      <span className="absolute top-[12vh] left-[16%] block size-[13vh] rounded-full bg-white/90 shadow-[0_0_9vh_5vh_#FFF6E6]" />
    </div>
    <div className="opening-slat-down absolute inset-0" style={{ "--wait": "0.45s" } as CSSProperties}>
      <Image src={hill} alt="" loading="eager" unoptimized className="absolute inset-x-0 top-[34vh] h-[66vh] w-full object-cover object-top" />
      <div className="absolute inset-x-0 top-[34vh] bottom-0 bg-[linear-gradient(transparent_14%,#FAF9F2D9_34%_82%,transparent)]" />
      <Image src={pin} alt="" loading="eager" unoptimized className="absolute top-[9vh] left-[60%] h-[36vh] w-auto max-w-none" />
    </div>
    <div className="absolute top-[41vh] left-[36%]">
      <span className="opening-seal absolute top-[85%] left-[8%] h-[1.800vh] w-full rounded-[50%] bg-[#4F6F55]/35 blur-[3px]" />
      <Image src={ball} alt="" loading="eager" unoptimized className="opening-drive relative size-[6.500vh] max-w-none" />
    </div>
  </>
);
