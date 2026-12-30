import Image from "next/image";
import { shortDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";

export function RuouVangCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative flex aspect-[390/700] w-full flex-col justify-end bg-[#4A0F1F] font-cormorant text-[#F6D9D3]">
      {coverPhoto
        ? <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[66%] w-full" />
        : <Image src={art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-x-0 top-0 h-auto w-full" />}
      {/* Nền và dải mờ đi theo khối chữ, để tên dài mấy dòng cũng đọc rõ trên mọi ảnh */}
      <div className={`relative flex flex-col gap-[18px] px-[30px] pb-[34px] ${coverPhoto ? "bg-[#4A0F1F] before:absolute before:inset-x-0 before:bottom-full before:h-28 before:bg-linear-to-t before:from-[#4A0F1F] before:to-transparent" : ""}`}>
        <p className="relative z-[2] text-[26px] leading-[1.4] italic">Trân trọng kính mời</p>
        <p className="relative z-[2] leading-[0.98] font-semibold text-[#FBEDE8]" style={{ fontSize: fitText(names, 72, 300, 0.5) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="relative z-[2] text-[38px] leading-[1.1] font-medium">{coverDateText(shortDate(content.date), edit)}</p>
      </div>
    </div>
  );
}
