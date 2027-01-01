import Image from "next/image";
import silk from "./silk.svg";
import wreath from "./wreath.svg";

/** Tấm lụa phủ kín, vòng hoa ở giữa. Bấm mở thì vòng lăn sang phải và kéo tấm lụa đi theo. */
export const MocLanOpening = () => (
  <>
    <div className="opening-draw absolute inset-y-0 right-0 -left-1 border-l-4 border-[#C39A4A] bg-[#E9DCC4] shadow-[0_0_24px_rgb(125_98_56/0.45)]">
      <Image src={silk} alt="" loading="eager" unoptimized className="size-full object-cover" />
    </div>
    <div className="absolute inset-x-0 top-[6vh] flex justify-center">
      <Image src={wreath} alt="" loading="eager" unoptimized className="opening-roll h-[41vh] max-h-[390px] w-auto max-w-none" />
    </div>
  </>
);
