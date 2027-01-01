import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Một vỏ sò xà cừ xoè rộng với viên ngọc ở gốc. Có ảnh cưới thì vành vỏ sò là mép dưới của ảnh. */
export function MinhChauCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-[#FBF8F6] text-center text-[#33292A]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[66.500%] w-full" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      <div className={`absolute inset-x-[8%] bottom-[3%] z-[2] flex flex-col items-center justify-center ${coverPhoto ? "top-[69%]" : "top-[66%]"}`}>
        <p className="text-[16px] leading-6">Trân trọng kính mời</p>
        <p className="mt-1 font-spectral leading-[1.2] font-light" style={{ fontSize: fitText(names, 44, 310, 0.56) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-2.5 text-[17px] leading-7 font-semibold text-[#8A4F3C]">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
