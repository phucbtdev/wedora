import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import frame from "./frame.svg";
import heart from "./heart.svg";

const heartMask = { maskImage: `url(${heart.src})`, WebkitMaskImage: `url(${heart.src})`, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" };

/** Hai tên sáng trong trái tim neon. Có ảnh cưới thì ảnh lấp đầy trái tim, tên chuyển xuống dưới. */
export function LasVegasCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  return (
    <div className="relative aspect-[390/700] w-full bg-linear-to-b from-[#1C0B3A] to-[#4A1670] text-center text-white">
      {coverPhoto && <div className="absolute top-[7.4%] left-[12.7%] h-[37.3%] w-[74.6%]" style={heartMask}><CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-0 size-full" /></div>}
      <Image src={coverPhoto ? frame : art} alt="" loading={eager ? "eager" : "lazy"} unoptimized className="absolute inset-0 size-full" />
      <div className={coverPhoto ? "absolute inset-x-[5%] top-[46.5%] z-[2] flex h-[30.5%] flex-col items-center justify-center" : "contents"}>
        <p className={`flex flex-col items-center justify-center font-pacifico leading-[1.42] text-[#FFD9EC] [text-shadow:0_0_6px_#FF4FA8,0_0_22px_#FF4FA8] ${coverPhoto ? "" : "absolute inset-x-[17%] top-[18%] z-[2] h-[27%]"}`} style={{ fontSize: fitText(names, 45, coverPhoto ? 300 : 240, 0.55) }}>
          {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <div className={coverPhoto ? "" : "absolute inset-x-6 top-[62%] z-[2]"}>
          <p className="text-[19px] leading-7 font-semibold text-[#8FF3FF]">{coverDateText(fullDate(content.date), edit)}</p>
          <p className="text-[16px] leading-6">{lunarDate(content.date)}</p>
        </div>
      </div>
    </div>
  );
}
