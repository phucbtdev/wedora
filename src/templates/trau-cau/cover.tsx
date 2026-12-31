import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Buồng cau, lá trầu trước mặt trống đồng, bên dưới là khoảng giấy dó để trống. Có ảnh cưới thì ảnh nằm trong khung vòm. */
export function TrauCauCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-[#FBF5E8] text-center text-[#3A1A14]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[76%] w-full" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      <div className={`absolute inset-x-[7%] z-[2] flex flex-col items-center justify-center ${coverPhoto ? "top-[67.500%] bottom-[2%]" : "top-[52%] bottom-[5%]"}`}>
        {!coverPhoto && <p className="mb-2 text-[17px] leading-7">Trân trọng kính mời</p>}
        <p className="font-upright leading-[1.15] font-semibold text-[#A8281C]" style={{ fontSize: fitText(names, 54, coverPhoto ? 300 : 320, coverPhoto ? 0.56 : 0.5) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className={`${coverPhoto ? "mt-2" : "mt-5"} text-[18px] leading-7 font-semibold`}>{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
