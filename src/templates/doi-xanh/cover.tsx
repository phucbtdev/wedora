import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Sân golf pastel lúc sáng sớm với cờ hồng trên đồi. Có ảnh cưới thì sườn đồi cỏ sọc là mép dưới của ảnh. */
export function DoiXanhCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-[#FAF9F2] text-center text-[#26402F]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[67%] w-full" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      <div className="absolute inset-x-[8%] top-[69%] bottom-[2%] z-[2] flex flex-col items-center justify-center">
        <p className="text-[16px] leading-6">Trân trọng kính mời</p>
        <p className="mt-1 font-fraunces leading-[1.2] font-light text-[#2F5A3F]" style={{ fontSize: fitText(names, 44, 310, 0.62) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-2.5 text-[17px] leading-7 font-semibold text-[#9A4B40]">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
