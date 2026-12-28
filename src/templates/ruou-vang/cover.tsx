import Image from "next/image";
import { shortDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverNameTexts, type CoverProps } from "../shared/cover";
import art from "./art.svg";

export function RuouVangCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  return (
    <div className="relative flex aspect-[390/700] w-full flex-col justify-end gap-[18px] bg-[#4A0F1F] px-[30px] pb-[34px] font-cormorant text-[#F6D9D3]">
      <Image src={art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-x-0 top-0 h-auto w-full" />
      <p className="relative text-[26px] leading-[1.4] italic">Trân trọng kính mời</p>
      <p className="relative leading-[0.98] font-semibold text-[#FBEDE8]" style={{ fontSize: fitText(names, 72, 300, 0.5) }}>
        {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
      </p>
      <p className="relative text-[38px] leading-[1.1] font-medium">{shortDate(content.date)}</p>
    </div>
  );
}
