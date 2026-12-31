import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Tên nằm trong vầng trăng trên mặt hồ. Có ảnh cưới thì ảnh tràn phần trên, tên chuyển xuống mặt nước. */
export function AnhDaoCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  const loading = eager ? "eager" : "lazy";
  return (
    <div className="relative aspect-[390/700] w-full bg-[#FBDDE3] text-center text-[#4A2733]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[67%] w-full" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={loading} unoptimized className="absolute inset-0 size-full" />
      <div className={`absolute z-[2] flex flex-col items-center justify-center ${coverPhoto ? "inset-x-[7%] top-[67%] bottom-[4%]" : "inset-x-[14%] top-[17%] bottom-[45%]"}`}>
        {!coverPhoto && <p className="mb-1 text-[17px] leading-7">Trân trọng kính mời</p>}
        <p className="font-charm leading-[1.35] text-[#8E3152]" style={{ fontSize: fitText(names, 44, coverPhoto ? 325 : 245, coverPhoto ? 0.62 : 0.52) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-1.5 text-[18px] leading-7 font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
