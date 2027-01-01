import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import frame from "./frame.svg";
import pair from "./pair.svg";

/** Rồng phượng pháp lam ôm vầng nhật song hỷ. Có ảnh cưới thì dải mây men màu là mép dưới của ảnh. */
export function LongPhungCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="enamel-lacquer relative aspect-[390/700] w-full text-center text-[#FFF1D6]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[64.300%] w-full" />}
      <Image src={coverPhoto ? frame : pair} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-x-0 top-0 h-auto w-full" />
      <div className="absolute inset-x-[7%] top-[69.500%] bottom-[2%] z-[2] flex flex-col items-center justify-center">
        <p className="text-[16px] leading-6">Trân trọng kính mời</p>
        <p className="mt-1 font-philosopher leading-[1.16] font-bold text-[#F8DF9C]" style={{ fontSize: fitText(names, 44, 318, 0.68) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-2 text-[17px] leading-7 font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
