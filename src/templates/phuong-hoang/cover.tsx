import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Đôi phượng thếp vàng chầu chữ hỷ trên gấm đỏ đô. Có ảnh cưới thì ảnh tràn phần trên, phượng đậu ở mép ảnh. */
export function PhuongHoangCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-[#5C0C1A] text-center text-[#FBF1DD]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[66%] w-full" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      <div className={`absolute inset-x-[9%] z-[2] flex flex-col items-center justify-center ${coverPhoto ? "top-[67%] bottom-[4%]" : "top-[61%] bottom-[5%]"}`}>
        {!coverPhoto && <p className="mb-1 text-[16px] leading-6">Trân trọng kính mời</p>}
        <p className="font-viaoda leading-[1.2] text-[#F5D994]" style={{ fontSize: fitText(names, 50, 310, 0.6) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-2 text-[18px] leading-7 font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
