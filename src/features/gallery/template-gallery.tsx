import Link from "next/link";
import { CoupleNameInputs, LiveCover, StartButton } from "@/components/couple-names";
import { Pagination } from "@/components/pagination";
import { paginate } from "@/lib/paginate";
import { templates } from "@/templates";
import { galleryHref, PAGE_SIZE, planName, plans, type Plan } from "./filters";

// Bề rộng bìa (px) ở từng cỡ màn hình, vừa khít hai hoặc ba cột.
export const coverWidth = "[--cover-w:148] min-[390px]:[--cover-w:163] min-[412px]:[--cover-w:174] sm:[--cover-w:184] md:[--cover-w:224] lg:[--cover-w:200] xl:[--cover-w:246]";

export function TemplateGallery({ plan, requestedPage }: { plan: Plan; requestedPage: string | undefined }) {
  const { page, pages, items } = paginate(templates.filter(plans[plan].test), requestedPage, PAGE_SIZE);
  return (
    <div className="mx-auto max-w-[1200px] px-6 pt-8 pb-16 lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10 lg:pt-14 lg:pb-24 xl:grid-cols-[300px_minmax(0,1fr)] xl:gap-12">
      <div className="lg:sticky lg:top-10 lg:self-start">
        <h1 className="text-title font-semibold md:text-display">Mẫu thiệp cưới</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">Nhập tên hai bạn để thấy ngay trên từng mẫu. Đổi mẫu lúc nào cũng được, nội dung vẫn giữ nguyên.</p>
        <div className="mt-6"><CoupleNameInputs /></div>
        <nav aria-label="Lọc theo gói" className="mt-6 lg:mt-8">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {(Object.keys(plans) as Plan[]).map((p) => (
              <li key={p}>
                <Link
                  href={galleryHref(p)}
                  scroll={false}
                  aria-current={p === plan ? "page" : undefined}
                  className="flex min-h-11 items-center justify-between gap-2 rounded-lg border border-border px-3.5 font-medium hover:bg-muted aria-[current]:border-primary aria-[current]:bg-primary aria-[current]:text-primary-foreground lg:border-transparent"
                >
                  {plans[p].label}
                  <span className="text-sm">{templates.filter(plans[p].test).length}<span className="sr-only"> mẫu</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <section aria-label="Danh sách mẫu" className={`mt-8 lg:mt-0 ${coverWidth}`}>
        {items.length === 0 ? (
          <p>Chưa có mẫu nào trong gói này. <Link href="/mau-thiep" className="font-medium text-primary underline underline-offset-4">Xem tất cả mẫu</Link></p>
        ) : (
          <ul className="grid grid-cols-[repeat(2,calc(var(--cover-w)*1px))] justify-between gap-y-10 sm:grid-cols-[repeat(3,calc(var(--cover-w)*1px))] lg:gap-y-14">
            {items.map((t) => (
              <li key={t.id} className="flex min-w-0 flex-col">
                <Link href={`/mau-thiep/${t.id}`} aria-label={`Xem thử mẫu ${t.name}`} className="group block rounded-xl">
                  <span className="block overflow-hidden rounded-xl shadow-[0_2px_6px_rgb(35_26_31/0.10),0_14px_28px_-12px_rgb(35_26_31/0.35)] transition-transform duration-200 motion-safe:group-hover:-translate-y-1.5">
                    <LiveCover templateId={t.id} />
                  </span>
                </Link>
                <h2 className="mt-4 text-xl font-semibold">{t.name}</h2>
                <p className="text-sm text-muted-foreground">{planName(t)}</p>
                <p className="mt-2 mb-4 hidden text-muted-foreground sm:block">{t.description}</p>
                <StartButton templateId={t.id} variant="outline" className="mt-3 sm:mt-auto" aria-label={`Dùng mẫu ${t.name}`}>Dùng mẫu này</StartButton>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-14 empty:hidden"><Pagination page={page} pages={pages} href={(n) => galleryHref(plan, n)} label="Các trang mẫu thiệp" /></div>
      </section>
    </div>
  );
}
