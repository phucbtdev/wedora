import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Một con phượng thếp vàng trên nền đỏ mận, không khung viền. Có ảnh cưới thì dải đuôi phượng là mép dưới của ảnh. */
export function PhungVuCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-[#4A0813] text-center text-[#F7EFE4]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[66%] w-full" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      <div className="absolute inset-x-[7%] top-[67.500%] bottom-[3%] z-[2] flex flex-col items-center justify-center">
        <p className="text-[16px] leading-6">Trân trọng kính mời</p>
        <p className="mt-1 font-playfair-sc leading-[1.22] text-[#F3D693]" style={{ fontSize: fitText(names, 41, 318, 0.72) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-2.5 text-[17px] leading-7 font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
