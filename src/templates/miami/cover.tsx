import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Đôi hồng hạc dưới mái hiên sọc, hai tên trên chiếc nhãn trắng nổi trên mặt nước. Ảnh cưới thế chỗ hồng hạc. */
export function MiamiCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-linear-to-b from-[#FFC2D1] via-[#FFE3E0] to-[#FFF1DC] text-center text-[#4A1532]">
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      {coverPhoto && <div className="absolute top-[11%] left-[17%] h-[51%] w-[66%] rounded-full bg-[repeating-linear-gradient(135deg,#E8457E_0_16px,#FFFFFF_16px_32px)] p-3"><CoverPhoto photo={coverPhoto} content={content} eager={eager} className="top-3 left-3 h-[calc(100%-24px)] w-[calc(100%-24px)] rounded-full" /></div>}
      <div className="absolute inset-x-[7%] top-[64%] bottom-[4%] flex flex-col items-center justify-center rounded-[44px] border-[5px] border-[#E8457E] bg-white px-3 outline-[5px] outline-white">
        <p className="relative z-[2] font-sansita leading-[1.16] font-semibold text-[#B01E5C]" style={{ fontSize: fitText(names, 50, 285, 0.58) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="relative z-[2] mt-2 text-[18px] leading-7 font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="relative z-[2] text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
