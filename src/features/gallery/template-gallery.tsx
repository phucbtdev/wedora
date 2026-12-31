import Link from "next/link";
import { CoupleNameInputs, LiveCover, StartButton } from "@/components/couple-names";
import { LinkLoader } from "@/components/logo-loader";
import { Pagination } from "@/components/pagination";
import { paginate } from "@/lib/paginate";
import type { CatalogItem } from "@/templates/catalog";
import { FILTER_FROM, filters, galleryHref, PAGE_SIZE, type Filter } from "./filters";
import { StyleFilter } from "./style-filter";

// Bề rộng bìa (px) ở từng cỡ màn hình, vừa khít hai, ba hoặc bốn cột.
export const coverWidth = "[--cover-w:148] min-[390px]:[--cover-w:163] min-[412px]:[--cover-w:174] sm:[--cover-w:184] md:[--cover-w:224] lg:[--cover-w:230]";

export function TemplateGallery({ templates, filter, requestedPage }: { templates: CatalogItem[]; filter: Filter; requestedPage: string | undefined }) {
  const { page, pages, items } = paginate(templates.filter(filters[filter].test), requestedPage, PAGE_SIZE);
  // Ít mẫu thì nhìn là thấy hết. Đang lọc sẵn từ link thì vẫn hiện, để có đường quay lại.
  const showFilter = templates.length >= FILTER_FROM || filter !== "tat-ca";
  return (
    <div className="mx-auto max-w-[1040px] px-6 pt-8 pb-28 md:pt-14">
      <div className="flex flex-col items-center text-center">
        <h1 className="text-title font-semibold md:text-display">Mẫu thiệp cưới</h1>
        <p className="mt-2 text-balance text-muted-foreground">Nhập tên hai bạn để thấy trên từng mẫu.</p>
        <div className="mt-5 w-full max-w-[460px] text-left"><CoupleNameInputs /></div>
        {showFilter && <StyleFilter templates={templates} current={filter} />}
      </div>

      <section aria-label="Danh sách mẫu" className={`mt-8 md:mt-12 ${coverWidth}`}>
        {items.length === 0 ? (
          <p className="text-center">Chưa có mẫu nào trong nhóm này. <Link href="/mau-thiep" className="font-medium text-primary underline underline-offset-4">Xem tất cả mẫu</Link></p>
        ) : (
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-8 md:gap-x-6 lg:gap-y-12">
            {items.map((t) => (
              <li key={t.id} className="w-[calc(var(--cover-w)*1px)]">
                <Link href={`/mau-thiep/${t.id}`} aria-label={`Xem thử mẫu ${t.name}`} className="group block rounded-3xl">
                  <span className="block overflow-hidden rounded-3xl shadow-[0_2px_6px_rgb(35_26_31/0.10),0_14px_28px_-12px_rgb(35_26_31/0.35)] transition-transform duration-200 motion-safe:group-hover:-translate-y-1.5">
                    <LiveCover templateId={t.id} />
                  </span>
                  <LinkLoader />
                </Link>
                <div className="mt-3 flex items-center justify-between gap-1 pl-1">
                  <div className="min-w-0">
                    <h2 className="text-sm leading-tight font-semibold min-[390px]:text-base md:text-xl">{t.name}</h2>
                    <p className="text-sm text-muted-foreground">{t.free ? "Miễn phí" : "Trọn vẹn"}</p>
                  </div>
                  <StartButton templateId={t.id} variant="outline" className="shrink-0 px-2.5 min-[390px]:px-3.5" aria-label={`Dùng mẫu ${t.name}`}>Dùng</StartButton>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-14 empty:hidden"><Pagination page={page} pages={pages} href={(n) => galleryHref(filter, n)} label="Các trang mẫu thiệp" /></div>
      </section>
    </div>
  );
}
