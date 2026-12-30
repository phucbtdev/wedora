import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";
import tiles from "./tiles.svg";

export function GachBongCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  const loading = eager ? "eager" : "lazy";
  return (
    <div className="flex aspect-[390/700] w-full flex-col bg-linear-to-b from-[#F2CF86] to-[#EFC777] text-center text-[#143B39]">
      <div className="relative w-full">
        {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="top-[17%] left-[20%] h-[79%] w-[60%] rounded-t-full" />}
        <Image src={coverPhoto ? frame : art} alt="" loading={loading} unoptimized className="relative block h-auto w-full" />
      </div>
      <div className="flex flex-1 flex-col justify-center px-5 pt-3 pb-4">
        <p className="font-philosopher leading-[1.14] font-bold" style={{ fontSize: fitText(names, 50, 320, 0.56) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-2.5 font-philosopher text-[21px] leading-[28px] font-bold">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="font-sans text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
      {/* Bậc thềm luôn nằm sát mép dưới, kể cả khi tên dài đẩy bìa cao thêm. */}
      <Image src={tiles} alt="" loading={loading} unoptimized className="block h-auto w-full border-t-[5px] border-[#A9472C]" />
    </div>
  );
}
