import Link from "next/link";
import { CoupleNameInputs, LiveCover, StartButton } from "@/components/couple-names";
import { LinkLoader } from "@/components/logo-loader";
import { Pagination } from "@/components/pagination";
import { segment, segmentedTrack } from "@/components/ui/segmented";
import { paginate } from "@/lib/paginate";
import type { CatalogItem } from "@/templates/catalog";
import { FILTER_FROM, galleryHref, PAGE_SIZE, planName, plans, type Plan } from "./filters";

// Bề rộng bìa (px) ở từng cỡ màn hình, vừa khít hai hoặc ba cột.
export const coverWidth = "[--cover-w:148] min-[390px]:[--cover-w:163] min-[412px]:[--cover-w:174] sm:[--cover-w:184] md:[--cover-w:224] lg:[--cover-w:280]";

export function TemplateGallery({ templates, plan, requestedPage }: { templates: CatalogItem[]; plan: Plan; requestedPage: string | undefined }) {
  const { page, pages, items } = paginate(templates.filter(plans[plan].test), requestedPage, PAGE_SIZE);
  // Ít mẫu thì nhìn là thấy hết, và gói đã ghi dưới từng mẫu. Đang lọc sẵn từ link thì vẫn hiện, để có đường quay lại.
  const showFilter = templates.length >= FILTER_FROM || plan !== "tat-ca";
  return (
    <div className="mx-auto max-w-[960px] px-6 pt-8 pb-28 md:pt-14">
      <div className="flex flex-col items-center text-center">
        <h1 className="text-title font-semibold md:text-display">Mẫu thiệp cưới</h1>
        <p className="mt-2 text-balance text-muted-foreground">Nhập tên hai bạn để thấy trên từng mẫu.</p>
        <div className="mt-5 w-full max-w-[460px] text-left"><CoupleNameInputs /></div>
        {showFilter && <nav aria-label="Lọc theo gói" className="mt-5 w-full max-w-[460px]">
          <ul className={segmentedTrack}>
            {(Object.keys(plans) as Plan[]).map((p) => (
              <li key={p}>
                <Link
                  href={galleryHref(p)}
                  scroll={false}
                  aria-current={p === plan ? "page" : undefined}
                  className={`${segment} whitespace-nowrap`}
                >
                  {plans[p].label}
                  <span className="text-sm">{templates.filter(plans[p].test).length}<span className="sr-only"> mẫu</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>}
      </div>

      <section aria-label="Danh sách mẫu" className={`mt-8 md:mt-12 ${coverWidth}`}>
        {items.length === 0 ? (
          <p>Chưa có mẫu nào trong gói này. <Link href="/mau-thiep" className="font-medium text-primary underline underline-offset-4">Xem tất cả mẫu</Link></p>
        ) : (
          <ul className="grid grid-cols-[repeat(2,calc(var(--cover-w)*1px))] justify-between gap-y-10 max-sm:[&>li:last-child:nth-child(odd)]:col-span-2 max-sm:[&>li:last-child:nth-child(odd)]:w-[calc(var(--cover-w)*1px)] max-sm:[&>li:last-child:nth-child(odd)]:justify-self-center sm:grid-cols-[repeat(3,calc(var(--cover-w)*1px))] lg:gap-y-14">
            {items.map((t) => (
              <li key={t.id} className="flex min-w-0 flex-col">
                <Link href={`/mau-thiep/${t.id}`} aria-label={`Xem thử mẫu ${t.name}`} className="group block rounded-3xl">
                  <span className="block overflow-hidden rounded-3xl shadow-[0_2px_6px_rgb(35_26_31/0.10),0_14px_28px_-12px_rgb(35_26_31/0.35)] transition-transform duration-200 motion-safe:group-hover:-translate-y-1.5">
                    <LiveCover templateId={t.id} />
                  </span>
                  <LinkLoader />
                </Link>
                <div className="mt-4 mb-3 text-center">
                  <h2 className="font-semibold md:text-xl">{t.name}</h2>
                  <p className="text-sm text-muted-foreground">{planName(t)}</p>
                </div>
                <StartButton templateId={t.id} variant="outline" aria-label={`Dùng mẫu ${t.name}`}>Dùng mẫu này</StartButton>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-14 empty:hidden"><Pagination page={page} pages={pages} href={(n) => galleryHref(plan, n)} label="Các trang mẫu thiệp" /></div>
      </section>
    </div>
  );
}
