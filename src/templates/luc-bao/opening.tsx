import Image from "next/image";
import cascade from "./cascade.svg";
import corner from "./corner.svg";
import cut from "./cut.svg";
import stone from "./stone.svg";

/** Bấm mở thì khung ngọc nở rộng, lỗ bát giác mở dần ra hết màn hình, hai cành lan lùi về hai bên. */
export const LucBaoOpening = () => (
  <>
    <div className="opening-facet absolute inset-0"><div className="size-full bg-[#04211A]"><Image src={stone} alt="" loading="eager" unoptimized className="size-full object-cover" /></div></div>
    <div className="opening-gem absolute inset-x-0 top-[9vh] flex justify-center"><Image src={cut} alt="" loading="eager" unoptimized className="h-[38vh] w-auto max-w-none" /></div>
    <Image src={cascade} alt="" loading="eager" unoptimized className="opening-spray-right absolute top-0 right-0 h-[46vh] w-auto max-w-none" />
    <Image src={corner} alt="" loading="eager" unoptimized className="opening-spray-left absolute top-[27vh] left-0 h-[28vh] w-auto max-w-none" />
  </>
);
