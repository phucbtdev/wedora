import Image from "next/image";
import pair from "./pair.svg";

/** Bấm mở thì rồng phượng xoay quanh vầng nhật rồi bay vút ra, màn sơn son quét mở một vòng như kim đồng hồ. */
export const LongPhungOpening = () => (
  <>
    <div className="opening-sweep absolute inset-0"><div className="absolute inset-0 bg-[#6A0A17]"><div className="enamel-lacquer absolute inset-0" /></div></div>
    <div className="opening-whirl absolute inset-x-0 top-[2vh] flex justify-center">
      <Image src={pair} alt="" loading="eager" unoptimized className="h-[50vh] w-auto max-w-none [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]" />
    </div>
  </>
);
