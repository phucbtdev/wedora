import Image from "next/image";
import valve from "./valve.svg";

/** Hai mảnh vỏ sò khép kín màn hình. Bấm mở thì viên ngọc loé sáng và hai mảnh bật ra trên dưới. */
export const MinhChauOpening = () => (
  <>
    <div className="opening-valve-up absolute inset-x-0 top-0 h-[42vh] border-b-2 border-[#B98470] bg-[#F4ECE8]">
      <Image src={valve} alt="" loading="eager" unoptimized className="size-full object-cover object-bottom" />
    </div>
    <div className="opening-valve-down absolute inset-x-0 top-[42vh] bottom-0 border-t border-[#CFA494] bg-[#F4ECE8]">
      <Image src={valve} alt="" loading="eager" unoptimized className="size-full rotate-180 object-cover object-bottom" />
      <div className="absolute inset-0 bg-[linear-gradient(transparent,#FBF8F6CC_30%_75%,transparent)]" />
    </div>
    <div className="absolute inset-x-0 top-[42vh] flex justify-center">
      <span className="opening-seal -mt-[7vh] block size-[14vh] rounded-full bg-[radial-gradient(circle_at_36%_30%,#FFFFFF_8%,#FFFBF9_26%,#F5E8E3_52%,#E0CECB_74%,#C8B6B8_92%,#DCCFCE)] shadow-[0_14px_26px_-8px_rgb(110_80_76/0.6)]" />
    </div>
  </>
);
