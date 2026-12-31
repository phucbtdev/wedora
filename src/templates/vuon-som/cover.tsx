import Image from "next/image";
import { fullDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";

export function VuonSomCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-[#DDE9CB] text-center font-lora text-[#1F3D29]">
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[66%] w-full" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-x-0 top-0 h-auto w-full" />
      {/* Phần đệm theo % bề rộng, để chữ luôn nằm ngay dưới tranh ở mọi cỡ màn hình */}
      <div className={`relative px-5 ${coverPhoto ? "pt-[122%]" : "pt-[118.5%]"} pb-6`}>
        <p className="relative z-[2] leading-[1.14] font-medium italic" style={{ fontSize: fitText(names, 46, 310) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="relative z-[2] mt-4 text-[20px] leading-[30px]">{coverDateText(fullDate(content.date), edit)}</p>
      </div>
    </div>
  );
}
