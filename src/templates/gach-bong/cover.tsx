import Image from "next/image";
import { fullDate, lunarDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { fitText } from "../fit-text";
import { coverDateText, coverNameTexts, type CoverProps } from "../shared/cover";
import { CoverPhoto } from "../shared/cover-photo";
import art from "./art.svg";
import flowers from "./flowers.svg";
import wall from "./wall.svg";

/** Khoét tròn bốn góc như biển hiệu cũ. */
const notched = "[mask:radial-gradient(circle_26px_at_0_0,#0000_98%,#000)_0_0/51%_51%_no-repeat,radial-gradient(circle_26px_at_100%_0,#0000_98%,#000)_100%_0/51%_51%_no-repeat,radial-gradient(circle_26px_at_0_100%,#0000_98%,#000)_0_100%/51%_51%_no-repeat,radial-gradient(circle_26px_at_100%_100%,#0000_98%,#000)_100%_100%/51%_51%_no-repeat]";

export function GachBongCover({ content, eager, edit }: CoverProps) {
  const names = coverNames(content);
  const { coverPhoto } = content;
  const loading = eager ? "eager" : "lazy";
  return (
    <div className="relative flex aspect-[390/700] w-full flex-col bg-[#1F5350] p-[7%] pt-[11%] text-center text-[#143B39]" style={{ backgroundImage: `url(${wall.src})`, backgroundSize: "20%", backgroundPosition: "top center" }}>
      {/* Ba lớp lồng nhau tạo viền vàng, đỏ gạch rồi đến mặt biển */}
      <div className={`flex flex-1 flex-col bg-[#F0C566] p-1.5 ${notched}`}>
        <div className={`flex flex-1 flex-col bg-[#A9472C] p-1 ${notched}`}>
          <div className={`flex flex-1 flex-col bg-[#FAF0DC] pb-5 ${notched}`}>
            {coverPhoto
              ? <div className="relative mx-auto mt-9 h-[300px] w-[78%] border-4 border-[#1F5350]"><CoverPhoto photo={coverPhoto} content={content} eager={eager} className="inset-0 size-full" /></div>
              : <Image src={art} alt="" loading={loading} unoptimized className="block h-auto w-full" />}
            <div className="flex flex-1 flex-col justify-center px-3 pt-3">
              <p className="relative z-[2] font-philosopher leading-[1.12] font-bold text-[#A9472C]" style={{ fontSize: fitText(names, 48, 280, 0.56) }}>
                {coverNameTexts(content, edit).map((n, i) => <span key={i} className="block">{n}</span>)}
              </p>
              <p className="relative z-[2] mt-3 border-y-2 border-[#D9A441] py-2 font-philosopher text-[21px] leading-[28px] font-bold">{coverDateText(fullDate(content.date), edit)}</p>
              <p className="relative z-[2] mt-2 font-sans text-[16px] leading-6">{lunarDate(content.date)}</p>
            </div>
          </div>
        </div>
      </div>
      <Image src={flowers} alt="" loading={loading} unoptimized className="pointer-events-none absolute inset-x-0 top-0 h-auto w-full" />
    </div>
  );
}
