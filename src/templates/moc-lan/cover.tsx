import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Một đoá mộc lan tựa vòng vàng trên lụa champagne, bên dưới để trống cho tên. Có ảnh cưới thì ảnh thay phần lụa. */
export function MocLanCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-[#FBF8F2] text-center text-[#2E2620]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[66%] w-full" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      <div className={`absolute bottom-[3%] z-[2] flex flex-col items-center justify-center ${coverPhoto ? "top-[67%] right-[6%] left-[22%]" : "inset-x-[7%] top-[67%]"}`}>
        <p className="text-[16px] leading-6">Trân trọng kính mời</p>
        <p className="mt-1 font-bodoni leading-[1.16] italic" style={{ fontSize: fitText(names, 44, 264, 0.54) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-3 text-[17px] leading-7 font-semibold text-[#7B5A1E]">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
