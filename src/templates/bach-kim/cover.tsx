import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Những lớp trắng uốn lượn sâu dần vào vùng sáng, hoa rum vươn từ góc phải. Có ảnh cưới thì sóng trắng là mép dưới của ảnh. */
export function BachKimCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-white text-[#1D2228]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[66%] w-full" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      <div className="absolute inset-x-[8%] top-[70%] bottom-[2%] z-[2] flex flex-col justify-center">
        <p className="text-[16px] leading-6">Trân trọng kính mời</p>
        <p className="mt-1.5 font-raleway leading-[1.2] font-normal tracking-[0.05em] uppercase" style={{ fontSize: fitText(names, 42, 326, 0.84) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-2.5 flex items-center gap-3 text-[17px] leading-7 font-semibold after:h-px after:flex-1 after:bg-[#9AA3AE]">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
