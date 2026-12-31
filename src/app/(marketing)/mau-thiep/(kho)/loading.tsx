import { LogoLoader } from "@/components/logo-loader";
import { SiteHeader } from "@/components/site-header";
import { coverWidth } from "@/features/gallery/template-gallery";

const block = "rounded-3xl bg-border motion-safe:animate-pulse";

/** Khung chờ cùng bố cục với kho mẫu, để bấm menu là thấy trang chuyển ngay. */
export default function Loading() {
  return (
    <>
      <SiteHeader />
      <main>
        <p role="status" className="sr-only">Đang mở kho mẫu…</p>
        <LogoLoader />
        <div aria-hidden="true" className="mx-auto max-w-[1040px] px-6 pt-8 pb-28 md:pt-14">
          <div className="flex flex-col items-center">
            <div className={`${block} h-9 w-56 md:h-11`} />
            <div className={`${block} mt-2 h-6 w-72`} />
            <div className={`${block} mt-5 h-18 w-full max-w-[460px]`} />
            <div className={`${block} mt-6 h-39 w-full max-w-[760px] sm:h-18`} />
          </div>
          <div className={`mt-8 flex flex-wrap justify-center gap-x-4 md:mt-12 md:gap-x-6 ${coverWidth}`}>
            {[1, 2, 3, 4].map((n) => <div key={n} className={`${block} aspect-[390/700] w-[calc(var(--cover-w)*1px)] max-sm:nth-[n+3]:hidden max-lg:nth-[4]:hidden`} />)}
          </div>
        </div>
      </main>
    </>
  );
}
