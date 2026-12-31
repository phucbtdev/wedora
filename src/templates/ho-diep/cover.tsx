import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Phiến cẩm thạch vỡ chéo và cành lan trắng, chữ canh phải bên dưới đường vỡ. Có ảnh cưới thì ảnh thay phiến đá. */
export function HoDiepCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-white text-right text-[#2A2723]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[62.500%] w-full" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      <div className="absolute inset-x-[8%] top-[65%] bottom-[3%] z-[2] flex flex-col items-end justify-center">
        <p className="text-[16px] leading-6">Trân trọng kính mời</p>
        <p className="mt-1 font-serif-display leading-[1.14]" style={{ fontSize: fitText(names, 48, 320, 0.56) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-3 border-t border-[#C9A24E] pt-2 text-[17px] leading-7 font-semibold text-[#7A5B1E]">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
