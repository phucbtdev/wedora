import Image from "next/image";
import { fullDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Tên nằm trên trời chiều, biển ở dưới. Ảnh cưới thế chỗ mặt trời. */
export function SongBienCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  const loading = eager ? "eager" : "lazy";
  const text = (
    <>
      <p className="relative z-[2] text-[18px] leading-7 font-medium">Trân trọng kính mời</p>
      <p className="relative z-[2] mt-1 font-dancing leading-[1.12] font-bold" style={{ fontSize: fitText(names, coverPhoto ? 56 : 70, 340, coverPhoto ? 0.52 : 0.48) }}>
        {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
      </p>
      <p className="relative z-[2] mt-2 text-[20px] leading-[30px] font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
    </>
  );
  // Có ảnh cưới thì ảnh tràn phần trên, chữ chuyển xuống mặt biển.
  if (coverPhoto) {
    return (
      <div className="relative aspect-[390/700] w-full bg-[#0E4A5A] text-center text-[#FFF6E4]">
        <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[66%] w-full" />
        <Image src={frame} alt="" loading={loading} unoptimized className="absolute inset-0 size-full" />
        <div className="absolute inset-x-5 top-[69%] bottom-[2%] flex flex-col items-center justify-center">{text}</div>
      </div>
    );
  }
  return (
    <div className="flex aspect-[390/700] w-full flex-col justify-between bg-linear-to-b from-[#FFAE8E] via-[#FFD2B0] to-[#FFF0D2] text-center text-[#0A3340]">
      <div className="px-5 pt-11">{text}</div>
      <Image src={art} alt="" loading={loading} unoptimized className="relative block h-auto w-full" />
    </div>
  );
}
