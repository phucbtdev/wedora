import Image from "next/image";
import { fullDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import curtain from "./curtain.svg";

/** Rạp phim: ngôi sao trên màn ảnh, hai tên trên bảng đèn. Ảnh cưới chiếu lên màn ảnh, sau hai cánh màn nhung. */
export function HollywoodCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  const loading = eager ? "eager" : "lazy";
  return (
    <div className="relative aspect-[390/700] w-full bg-[#16171D] text-center text-[#16171D]">
      {!coverPhoto && <Image src={art} alt="" loading={loading} unoptimized className="absolute inset-0 size-full" />}
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="top-[5%] left-[8%] h-[48%] w-[84%]" />}
      <Image src={curtain} alt="" loading={loading} unoptimized className="absolute inset-0 size-full" />
      <div className="absolute inset-x-[10.5%] top-[56%] bottom-[17.4%] z-[2] flex flex-col items-center justify-center">
        <p className="font-chonburi leading-[1.3] text-[#8E0E22]" style={{ fontSize: fitText(names, 42, 290, 0.64) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-2 text-[18px] leading-7 font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
      </div>
    </div>
  );
}
