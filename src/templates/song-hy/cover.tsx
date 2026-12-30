import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

export function SongHyCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="flex aspect-[390/700] w-full flex-col items-center bg-[#A5161D] pt-[34px] text-center font-yeseva text-[#FFE9C2]">
      <p className="relative z-[2] text-[20px] leading-[30px]">Lễ thành hôn</p>
      <div className="relative mt-2 w-full">
        {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="top-[2.6%] left-[15.4%] h-[97.4%] w-[69.2%] rounded-t-full" />}
        <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="relative block h-auto w-full" />
      </div>
      <div className="w-full flex-1 bg-[#7E0D14] px-5 pt-6 pb-4">
        <p className="relative z-[2] leading-[1.16] text-[#F6CE73]" style={{ fontSize: fitText(names, 42, 310) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="relative z-[2] mt-3 text-[20px] leading-[30px]">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="relative z-[2] mt-1 font-sans text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
