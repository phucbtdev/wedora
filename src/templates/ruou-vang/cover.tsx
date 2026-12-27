import Image from "next/image";
import { shortDate } from "@/lib/dates";
import type { WeddingContent } from "@/lib/wedding";
import { fitText } from "../fit-text";
import art from "./art.svg";

export function RuouVangCover({ content }: { content: WeddingContent }) {
  const size = fitText([content.groomName, content.brideName], 72, 330, 0.5);
  return (
    <div className="relative flex h-full flex-col justify-end gap-[18px] overflow-hidden bg-[#4A0F1F] px-[30px] pb-[34px] font-cormorant text-[#F6D9D3]">
      <Image src={art} alt="" width={390} height={700} unoptimized className="absolute inset-0" />
      <p className="relative text-[26px] leading-[1.4] italic">Trân trọng kính mời</p>
      <p className="relative leading-[0.98] font-semibold text-[#FBEDE8]" style={{ fontSize: size }}>
        <span className="block">{content.groomName}</span>
        <span className="block">{content.brideName}</span>
      </p>
      <p className="relative text-[38px] leading-[1.1] font-medium">{shortDate(content.date)}</p>
    </div>
  );
}
