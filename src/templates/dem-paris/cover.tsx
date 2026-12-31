import Image from "next/image";
import { fullDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";
import photoFrame from "./photo.svg";

/** Áp phích art deco: một tên trên đỉnh tháp, một tên dưới chân tháp. */
export function DemParisCover({ content, eager, edit }: CoverProps) {
  const { coverPhoto } = content;
  const loading = eager ? "eager" : "lazy";
  const [first, second] = coverNameTexts(content, edit);
  const name = "relative z-[2] font-josefin leading-[1.2] font-semibold text-[#E6C67F] uppercase";
  const style = { fontSize: fitText(coverNames(content), 44, 320, 0.7) };
  if (coverPhoto) {
    return (
      <div className="relative aspect-[390/700] w-full bg-[#14130F] text-center text-[#F3E7CC]">
        <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[66%] w-full" />
        <Image src={photoFrame} alt="" loading={loading} unoptimized className="absolute inset-0 size-full" />
        <div className="absolute inset-x-8 top-[67%] bottom-[4%] flex flex-col items-center justify-center">
          <p className={name} style={style}>{first}</p>
          <p className={name} style={style}>{second}</p>
          <p className="relative z-[2] mt-2 text-[18px] leading-7 font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="relative flex aspect-[390/700] w-full flex-col bg-linear-to-b from-[#0B2A24] to-[#14130F] px-8 pt-10 pb-10 text-center text-[#F3E7CC]">
      <Image src={frame} alt="" loading={loading} unoptimized className="absolute inset-0 size-full" />
      <p className={name} style={style}>{first}</p>
      <div className="relative -mx-6 my-1 min-h-0 flex-1"><Image src={art} alt="" loading={loading} unoptimized className="absolute inset-0 size-full object-contain" /></div>
      <p className={name} style={style}>{second}</p>
      <p className="relative z-[2] mt-1 text-[18px] leading-7 font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
    </div>
  );
}
