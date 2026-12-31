import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

/** Tên trên nền trời, bên dưới là luống cẩm tú cầu buộc nơ lụa. Ảnh cưới nằm trong khung ren, hoa thu về hai góc. */
export function CamTuCauCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-linear-to-b from-[#D3E5F7] to-[#F6FAFE] text-center text-[#24385C]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="top-[42%] left-[12.300%] h-[52.600%] w-[75.400%] rounded-[34px]" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      <div className={`absolute inset-x-[7%] z-[2] flex flex-col items-center justify-center ${coverPhoto ? "top-[7%] bottom-[64.500%]" : "top-[12%] bottom-[43%]"}`}>
        {!coverPhoto && <p className="mb-2 text-[17px] leading-7">Trân trọng kính mời</p>}
        <p className="font-style-script leading-[1.12] text-[#2F5687]" style={{ fontSize: fitText(names, coverPhoto ? 50 : 62, 325, coverPhoto ? 0.62 : 0.5) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-2 text-[18px] leading-7 font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
