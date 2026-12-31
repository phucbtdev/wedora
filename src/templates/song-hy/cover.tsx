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
    <div className="relative flex aspect-[390/700] w-full flex-col items-center bg-[#A5161D] text-center font-yeseva text-[#FFE9C2]">
      {coverPhoto
        ? (
          <>
            <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[66%] w-full" />
            <Image src={frame} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
          </>
        )
        : (
          <>
            <p className="relative z-[2] pt-[34px] text-[20px] leading-[30px]">Lễ thành hôn</p>
            <Image src={art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="relative mt-2 block h-auto w-full" />
          </>
        )}
      <div className={`w-full px-5 ${coverPhoto ? "absolute inset-x-0 top-[68.500%] bottom-[2%] flex flex-col justify-center" : "flex-1 bg-[#7E0D14] pt-6 pb-4"}`}>
        <p className="relative z-[2] leading-[1.16] text-[#F6CE73]" style={{ fontSize: fitText(names, 42, 310) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className={`relative z-[2] text-[20px] leading-[30px] ${coverPhoto ? "mt-2" : "mt-3"}`}>{coverDateText(fullDate(content.date), edit)}</p>
        <p className="relative z-[2] mt-1 font-sans text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
