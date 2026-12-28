import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverNameTexts, type CoverProps } from "../shared/cover";
import art from "./art.svg";

export function SongHyCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  return (
    <div className="flex aspect-[390/700] w-full flex-col items-center bg-[#A5161D] pt-[34px] text-center font-yeseva text-[#FFE9C2]">
      <p className="text-[20px] leading-[30px]">Lễ thành hôn</p>
      <Image src={art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="mt-2 block h-auto w-full" />
      <div className="w-full flex-1 bg-[#7E0D14] px-5 pt-6 pb-4">
        <p className="leading-[1.16] text-[#F6CE73]" style={{ fontSize: fitText(names, 42, 310) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-3 text-[20px] leading-[30px]">{fullDate(content.date)}</p>
        <p className="mt-1 font-sans text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
