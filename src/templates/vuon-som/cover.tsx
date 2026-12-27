import Image from "next/image";
import { fullDate } from "@/lib/dates";
import type { WeddingContent } from "@/lib/wedding";
import { fitText } from "../fit-text";
import art from "./art.svg";

export function VuonSomCover({ content }: { content: WeddingContent }) {
  const size = fitText([content.groomName, content.brideName], 46, 340);
  return (
    <div className="relative h-full overflow-hidden bg-[#DDE9CB] text-center font-lora text-[#1F3D29]">
      <Image src={art} alt="" width={390} height={700} unoptimized className="absolute inset-0" />
      <div className="absolute inset-x-5 top-[462px]">
        <p className="leading-[1.14] font-medium italic" style={{ fontSize: size }}>
          <span className="block">{content.groomName}</span>
          <span className="block">{content.brideName}</span>
        </p>
        <p className="mt-4 text-[20px] leading-[30px]">{fullDate(content.date)}</p>
      </div>
    </div>
  );
}
