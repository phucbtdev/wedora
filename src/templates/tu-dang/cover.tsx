import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Xích đu dưới giàn tử đằng, tên hai bạn nằm giữa hai dây. Có ảnh cưới thì ảnh treo vào chỗ chiếc ghế. */
export function TuDangCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-[#F7F2FE] text-center text-[#43296E]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="top-[13.700%] left-[10.200%] h-[48.600%] w-[79.600%]" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      <div className={`absolute z-[2] flex flex-col items-center justify-center ${coverPhoto ? "inset-x-[8%] top-[67%] bottom-[2%]" : "inset-x-[16.500%] top-[18%] bottom-[36%]"}`}>
        {!coverPhoto && <p className="mb-1 text-[16px] leading-6">Trân trọng kính mời</p>}
        <p className="font-allura leading-[1.12] [-webkit-text-stroke:0.4px]" style={{ fontSize: coverPhoto ? fitText(names, 56, 300, 0.46) : fitText(names, 58, 240, 0.44) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className={`${coverPhoto ? "mt-1" : "mt-3"} text-[17px] leading-7 font-semibold`}>{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
