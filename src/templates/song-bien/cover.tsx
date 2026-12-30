import Image from "next/image";
import { fullDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

export function SongBienCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="flex aspect-[390/700] w-full flex-col bg-[#0E4A5A] text-center text-[#E9F7F4]">
      <div className="relative w-full">
        {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[76%] w-full" />}
        <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="relative block h-auto w-full" />
      </div>
      <div className="flex flex-1 flex-col justify-center px-5 pt-1 pb-6">
        <p className="text-[18px] leading-7">Trân trọng kính mời</p>
        <p className="mt-1 font-dancing leading-[1.16] font-bold text-[#FFC7A8]" style={{ fontSize: fitText(names, 62, 330, 0.48) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-3 text-[20px] leading-[30px]">{coverDateText(fullDate(content.date), edit)}</p>
      </div>
    </div>
  );
}
