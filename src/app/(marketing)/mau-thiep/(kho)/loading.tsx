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
        <div aria-hidden="true" className="mx-auto max-w-[1200px] px-6 pt-8 pb-16 lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10 lg:pt-14 xl:grid-cols-[300px_minmax(0,1fr)] xl:gap-12">
          <div>
            <div className={`${block} h-10 w-56`} />
            <div className={`${block} mt-4 h-16`} />
            <div className={`${block} mt-6 h-18`} />
            <div className={`${block} mt-6 h-13`} />
          </div>
          <div className={`mt-8 grid grid-cols-[repeat(2,calc(var(--cover-w)*1px))] justify-between gap-y-10 sm:grid-cols-[repeat(3,calc(var(--cover-w)*1px))] lg:mt-0 ${coverWidth}`}>
            {[1, 2, 3].map((n) => <div key={n} className={`${block} aspect-[390/700]`} />)}
          </div>
        </div>
      </main>
    </>
  );
}
