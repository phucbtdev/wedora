import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Hoa mẫu đơn xếp bằng giấy trắng, tên trên tấm giấy trên cùng. Ảnh cưới nằm sau các lớp giấy, thế chỗ vòng hoa. */
export function NgocTraiCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-white text-center text-[#33302C]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[62%] w-full" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      <div className="absolute inset-x-[7%] top-[64.5%] bottom-[7.500%] z-[2] flex flex-col items-center justify-center">
        <p className="font-prata leading-[1.24] text-[#7A5B1E]" style={{ fontSize: fitText(names, 44, 325, 0.68) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-2.5 text-[18px] leading-7 font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
