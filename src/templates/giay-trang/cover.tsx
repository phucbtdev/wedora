import Image from "next/image";
import { shortDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Bìa tạp chí: ngày cưới làm măng sét, hai tên so le ở chân trang. */
export function GiayTrangCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  const loading = eager ? "eager" : "lazy";
  const date = coverDateText(shortDate(content.date), edit);
  const strip = <div className="mx-5 mt-2 flex justify-between border-y border-[#2B2826] py-1.5 text-[16px] leading-6"><span>Thiệp cưới</span><span>Trân trọng kính mời</span></div>;
  return (
    <div className="relative flex aspect-[390/700] w-full flex-col bg-[#FAF7F2] text-[#2B2826]">
      {coverPhoto
        ? (
          <>
            <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[64%] w-full" />
            <Image src={frame} alt="" loading={loading} unoptimized className="absolute inset-0 size-full" />
            <p className="relative z-[2] mt-[107%] w-fit bg-[#FAF7F2] pt-1.5 pr-5 pl-5 font-playfair text-[46px] leading-[1.1] tracking-[-0.03em] text-[#A84E2C]">{date}</p>
            {strip}
          </>
        )
        : (
          <>
            <p className="relative z-[2] px-4 pt-5 text-center font-playfair text-[72px] leading-[1.1] tracking-[-0.03em] text-[#A84E2C]">{date}</p>
            {strip}
            <Image src={art} alt="" loading={loading} unoptimized className="block h-auto w-full" />
          </>
        )}
      <p className="relative z-[2] px-5 pt-3 pb-6 font-playfair leading-[1.08]" style={{ fontSize: fitText(names, coverPhoto ? 56 : 60, 350, 0.56) }}>
        {coverNameTexts(content, edit).map((n, i) => <span key={i} className={`block ${i ? "text-right" : ""}`}>{n}</span>)}
      </p>
    </div>
  );
}
