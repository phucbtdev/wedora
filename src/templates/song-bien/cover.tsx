import Image from "next/image";
import { fullDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Tên nằm trên trời chiều, biển ở dưới. Ảnh cưới thế chỗ mặt trời. */
export function SongBienCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="flex aspect-[390/700] w-full flex-col justify-between bg-linear-to-b from-[#FFAE8E] via-[#FFD2B0] to-[#FFF0D2] text-center text-[#0A3340]">
      <div className="px-5 pt-11">
        <p className="relative z-[2] text-[18px] leading-7 font-medium">Trân trọng kính mời</p>
        <p className="relative z-[2] mt-1 font-dancing leading-[1.12] font-bold" style={{ fontSize: fitText(names, 70, 340, 0.48) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="relative z-[2] mt-2 text-[20px] leading-[30px] font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
      </div>
      <div className="relative w-full">
        {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="top-[5%] left-[13%] aspect-square w-[74%] rounded-full border-[6px] border-[#FFFDF6]" />}
        <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="relative block h-auto w-full" />
      </div>
    </div>
  );
}
