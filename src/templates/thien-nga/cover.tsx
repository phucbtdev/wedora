import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Gia huy có chữ cái đầu tên hai bạn, giữa khoảng trắng. Có ảnh cưới thì huy hiệu thu nhỏ, đè lên mép dưới của ảnh. */
export function ThienNgaCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-[#FBFBFD] text-center text-[#1D2B53]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[66%] w-full" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      <p aria-hidden="true" className={`absolute left-1/2 z-[2] flex -translate-x-[58%] -translate-y-1/2 justify-center font-pinyon leading-none text-[#F0D998] ${coverPhoto ? "top-[58.300%] text-[27px]" : "top-[31%] text-[41px]"}`}>
        {names.map((name, i) => <span key={i} className={i ? "translate-y-[0.300em]" : "-mr-[0.120em] -translate-y-[0.300em]"}>{[...name.normalize("NFC")][0]!.toLocaleUpperCase("vi")}</span>)}
      </p>
      <div className={`absolute inset-x-[9%] z-[2] flex flex-col items-center justify-center ${coverPhoto ? "top-[67.500%] bottom-[4.500%]" : "top-[50%] bottom-[7%]"}`}>
        {!coverPhoto && <p className="mb-2 text-[17px] leading-7">Trân trọng kính mời</p>}
        <p className="font-pinyon leading-[1.2] [-webkit-text-stroke:0.3px]" style={{ fontSize: fitText(names, 52, 310, coverPhoto ? 0.58 : 0.52) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className={`${coverPhoto ? "mt-1.5" : "mt-4"} text-[18px] leading-7 font-semibold`}>{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
