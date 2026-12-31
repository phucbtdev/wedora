import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";

/** Cả bìa là một ô cửa kính ghép; tên nằm trên tấm kính sáng. Ảnh cưới thế chỗ hoa hồng, giữ lại vòng kính ngoài. */
export function KinhMauCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-[#14143A] text-center text-[#1B1B3F]">
      <Image src={art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="top-[14.3%] left-[17.95%] aspect-square w-[64.1%] rounded-full border-4 border-[#0B0B20]" />}
      <div className="absolute inset-x-[14%] top-[58%] bottom-[7.5%] z-[2] flex flex-col items-center justify-center">
        <p className="font-grenze leading-[1.02] font-medium text-[#8E1737]" style={{ fontSize: fitText(names, 58, 268, 0.5) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-3 text-[18px] leading-7 font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
