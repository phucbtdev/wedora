import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Tên nằm trong gương bầu dục mạ vàng. Có ảnh cưới thì ảnh ở trong gương, tên chuyển xuống dưới. */
export function CungDienCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-[#CFE0E9] text-center text-[#22344C]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="top-[10.6%] left-[17.7%] h-[46.8%] w-[64.6%] rounded-[50%]" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      <div className={`absolute z-[2] flex flex-col items-center justify-center ${coverPhoto ? "inset-x-[9%] top-[63%] bottom-[4%]" : "inset-x-[17%] top-[31%] bottom-[21%]"}`}>
        {!coverPhoto && <p className="text-[17px] leading-7">Trân trọng kính mời</p>}
        <p className="mt-1 font-great-vibes leading-[1.24] text-[#6E4F12] [font-size-adjust:0.42]" style={{ fontSize: fitText(names, 45, coverPhoto ? 310 : 205, 0.56) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-3 text-[18px] leading-7 font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
        <p className={`text-[16px] leading-6 ${coverPhoto ? "" : "max-w-[190px] text-balance"}`}>{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
