import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";
import stone from "./stone.svg";

/** Lan trắng đổ qua khung ngọc cắt giác trên đá malachite. Có ảnh cưới thì ảnh thay khung, vát hai góc dưới. */
export function LucBaoCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  const loading = eager ? "eager" : "lazy";
  return (
    <div className="relative aspect-[390/700] w-full bg-[#04211A] text-center text-[#FBF7EC]">
      <Image src={stone} alt="" loading={loading} unoptimized className="absolute inset-0 size-full" />
      {coverPhoto && <CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-x-0 top-0 h-[64.300%] w-full [clip-path:polygon(0_0,100%_0,100%_89.3%,85.1%_100%,14.9%_100%,0_89.3%)]" />}
      <Image src={coverPhoto ? frame : art} alt="" loading={loading} unoptimized className="absolute inset-x-0 top-0 h-auto w-full" />
      <div className="absolute inset-x-[7%] top-[69.500%] bottom-[2%] z-[2] flex flex-col items-center justify-center">
        <p className="text-[16px] leading-6">Trân trọng kính mời</p>
        <p className="mt-1 font-cormorant-sc leading-[1.14] font-semibold text-[#F6E2A8]" style={{ fontSize: fitText(names, 46, 322, 0.66) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <p className="mt-2 text-[17px] leading-7 font-semibold">{coverDateText(fullDate(content.date), edit)}</p>
        <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
      </div>
    </div>
  );
}
