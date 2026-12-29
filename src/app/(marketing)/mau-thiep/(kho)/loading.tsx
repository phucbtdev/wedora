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
        <div aria-hidden="true" className="mx-auto max-w-[960px] px-6 pt-8 pb-28 md:pt-14">
          <div className="flex flex-col items-center">
            <div className={`${block} h-9 w-56 md:h-11`} />
            <div className={`${block} mt-2 h-6 w-72`} />
            <div className={`${block} mt-5 h-18 w-full max-w-[460px]`} />
          </div>
          <div className={`mt-8 grid grid-cols-[repeat(2,calc(var(--cover-w)*1px))] justify-between gap-y-10 sm:grid-cols-[repeat(3,calc(var(--cover-w)*1px))] md:mt-12 ${coverWidth}`}>
            {[1, 2, 3].map((n) => <div key={n} className={`${block} aspect-[390/700] max-sm:last:hidden`} />)}
          </div>
        </div>
      </main>
    </>
  );
}
