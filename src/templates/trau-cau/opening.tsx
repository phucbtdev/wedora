import Image from "next/image";
import drum from "./drum.svg";

/** Tấm sơn son và mặt trống đồng. Bấm mở thì trống xoay, phóng lớn dần, tấm sơn mở ra từ chính giữa mặt trống. */
export const TrauCauOpening = () => (
  <>
    <div className="opening-iris absolute inset-0"><div className="size-full bg-[radial-gradient(circle_at_50%_27vh,#C23A29,#8C1D14_60%,#6A130D)]" /></div>
    <Image src={drum} alt="" loading="eager" unoptimized className="opening-drum absolute top-[27vh] left-1/2 size-[min(86vw,46vh)] -translate-1/2" />
  </>
);
