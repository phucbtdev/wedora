import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import type { WeddingContent } from "@/lib/wedding";
import { fitText } from "../fit-text";
import art from "./art.svg";

export function SongHyCover({ content }: { content: WeddingContent }) {
  const size = fitText([content.groomName, content.brideName], 42, 340);
  return (
    <div className="flex h-full flex-col items-center overflow-hidden bg-[#A5161D] pt-[34px] text-center font-yeseva text-[#FFE9C2]">
      <p className="text-[20px] leading-[30px]">Lễ thành hôn</p>
      <Image src={art} alt="" width={390} height={380} unoptimized className="mt-2 block" />
      <div className="w-full flex-1 bg-[#7E0D14] px-5 pt-6">
        <p className="leading-[1.16] text-[#F6CE73]" style={{ fontSize: size }}>
          <span className="block">{content.groomName}</span>
          <span className="block">{content.brideName}</span>
        </p>
        <p className="mt-3 text-[20px] leading-[30px]">{fullDate(content.date)}</p>
        <p className="mt-1 font-sans text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
