import Image from "next/image";
import { fullDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";

export function GiayTrangCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="flex aspect-[390/700] w-full flex-col bg-[#FAF7F2] p-3.5 text-center text-[#2B2826]">
      <div className="flex flex-1 flex-col border border-[#2B2826]">
        <p className="pt-5 font-playfair text-[20px] leading-7 italic">Trân trọng kính mời</p>
        {coverPhoto
          ? <div className="relative mx-auto mt-4 aspect-[4/5] w-[78%]"><CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-0 size-full" /></div>
          : <Image src={art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="mt-[-8%] block h-auto w-full" />}
        <div className="flex flex-1 flex-col justify-center px-3 pt-4 pb-6">
          <p className="font-playfair leading-[1.16]" style={{ fontSize: fitText(names, 48, 310, 0.58) }}>
            {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
          </p>
          <p className="mt-3 text-[18px] leading-7">{coverDateText(fullDate(content.date), edit)}</p>
        </div>
      </div>
    </div>
  );
}
