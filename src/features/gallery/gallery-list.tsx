"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { LiveCover, StartButton } from "@/components/couple-names";
import { LinkLoader } from "@/components/logo-loader";
import { Pagination } from "@/components/pagination";
import { paginate } from "@/lib/paginate";
import type { CatalogItem } from "@/templates/catalog";
import { FILTER_FROM, filters, galleryHref, PAGE_SIZE, readFilter } from "./filters";
import { StyleFilter } from "./style-filter";

// Bề rộng bìa (px) ở từng cỡ màn hình, vừa khít hai, ba hoặc bốn cột.
const coverWidth = "[--cover-w:148] min-[390px]:[--cover-w:163] min-[412px]:[--cover-w:174] sm:[--cover-w:184] md:[--cover-w:224] lg:[--cover-w:230]";
const coverSizes = "(min-width: 768px) 230px, 174px";

type Query = { filter: string | null; page: string | undefined };

/** Trang được lưu sẵn cho mọi người nên máy chủ không đọc địa chỉ; phần lọc và số trang đọc ở trình duyệt. */
function ReadQuery({ onRead }: { onRead: (q: Query) => void }) {
  const params = useSearchParams();
  const filter = params.get("loc") ?? params.get("goi");
  const page = params.get("trang") ?? undefined;
  useEffect(() => onRead({ filter, page }), [filter, page, onRead]);
  return null;
}

export function GalleryList({ templates }: { templates: CatalogItem[] }) {
  const [query, setQuery] = useState<Query>({ filter: null, page: undefined });
  const filter = readFilter(query.filter);
  const { page, pages, items } = paginate(templates.filter(filters[filter].test), query.page, PAGE_SIZE);
  // Ít mẫu thì nhìn là thấy hết. Đang lọc sẵn từ link thì vẫn hiện, để có đường quay lại.
  const showFilter = templates.length >= FILTER_FROM || filter !== "tat-ca";
  return (
    <>
      <Suspense fallback={null}><ReadQuery onRead={setQuery} /></Suspense>
      {showFilter && <div className="flex justify-center text-center"><StyleFilter templates={templates} current={filter} /></div>}
      <section aria-label="Danh sách mẫu" className={`mt-8 md:mt-12 ${coverWidth}`}>
        {items.length === 0 ? (
          <p className="text-center">Chưa có mẫu nào trong nhóm này. <Link href="/mau-thiep" className="font-medium text-primary underline underline-offset-4">Xem tất cả mẫu</Link></p>
        ) : (
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-8 md:gap-x-6 lg:gap-y-12">
            {items.map((t, i) => (
              <li key={t.id} className="w-[calc(var(--cover-w)*1px)]">
                <Link href={`/mau-thiep/${t.id}`} aria-label={`Xem thử mẫu ${t.name}`} className="group block rounded-3xl">
                  <span className="block overflow-hidden rounded-3xl shadow-[0_2px_6px_rgb(35_26_31/0.10),0_14px_28px_-12px_rgb(35_26_31/0.35)] transition-transform duration-200 motion-safe:group-hover:-translate-y-1.5">
                    <LiveCover templateId={t.id} sizes={coverSizes} eager={i < 4} />
                  </span>
                  <LinkLoader />
                </Link>
                <div className="mt-3 flex items-center justify-between gap-1 pl-1">
                  <div className="min-w-0">
                    <h2 className="text-sm leading-tight font-semibold min-[390px]:text-base md:text-xl">{t.name}</h2>
                    <p className="text-sm text-muted-foreground">{t.free ? "Miễn phí" : "Trả phí"}</p>
                  </div>
                  <StartButton templateId={t.id} variant="outline" className="shrink-0 px-2.5 min-[390px]:px-3.5" aria-label={`Dùng mẫu ${t.name}`}>Dùng</StartButton>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-14 empty:hidden"><Pagination page={page} pages={pages} href={(n) => galleryHref(filter, n)} label="Các trang mẫu thiệp" /></div>
      </section>
    </>
  );
}
