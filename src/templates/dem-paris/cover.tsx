import Image from "next/image";
import { fullDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Áp phích art deco: một tên trên đỉnh tháp, một tên dưới chân tháp. */
export function DemParisCover({ content, eager, edit }: CoverProps) {
  const { coverPhoto } = content;
  const loading = eager ? "eager" : "lazy";
  const [first, second] = coverNameTexts(content, edit);
  const name = "relative z-[2] font-josefin leading-[1.2] font-semibold text-[#E6C67F] uppercase";
  const style = { fontSize: fitText(coverNames(content), 44, 320, 0.7) };
  return (
    <div className="relative flex aspect-[390/700] w-full flex-col bg-linear-to-b from-[#0B2A24] to-[#14130F] px-8 pt-10 pb-10 text-center text-[#F3E7CC]">
      <Image src={frame} alt="" loading={loading} unoptimized className="absolute inset-0 size-full" />
      <p className={name} style={style}>{first}</p>
      {coverPhoto
        ? (
          <div className="relative my-3 min-h-0 flex-1 bg-[#E6C67F] p-1 [clip-path:polygon(50%_0,72%_4%,72%_9%,88%_13%,88%_19%,100%_23%,100%_100%,0_100%,0_23%,12%_19%,12%_13%,28%_9%,28%_4%)]">
            <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-1 h-[calc(100%-8px)] w-[calc(100%-8px)] [clip-path:inherit]" />
          </div>
        )
        : <div className="relative -mx-6 my-1 min-h-0 flex-1"><Image src={art} alt="" loading={loading} unoptimized className="absolute inset-0 size-full object-contain" /></div>}
      <p className={name} style={style}>{second}</p>
      <p className="relative z-[2] mt-1 text-[18px] leading-7 font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
    </div>
  );
}
