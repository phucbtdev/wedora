"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { LogoLoader } from "@/components/logo-loader";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { listWeddings } from "./actions";
import { AdminData } from "./admin-data";
import { statuses, weddingsHref, type Filters } from "./filters";
import { SearchFilters } from "./search-filters";
import { WeddingList } from "./wedding-list";

export function WeddingsPanel({ filters }: { filters: Filters }) {
  const { q, status } = filters;
  return (
    <>
      <SearchFilters action="/quan-tri/dam-cuoi" label="Tìm đám cưới" hint="Nhập tên, email hoặc dán link thiệp." placeholder="Ví dụ: Ngọc Tiền" q={q} status={status} statuses={statuses} hrefOf={(s) => weddingsHref({ q, status: s, page: 1 })} />
      <AdminData key={weddingsHref(filters)} load={listWeddings} input={filters} loading={<div className="flex flex-col gap-3"><LogoLoader />{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16 rounded-3xl" />)}</div>}>
        {({ items, total, page, pages }) =>
          total === 0 ? (
            <Empty>
              <EmptyMedia><Search /></EmptyMedia>
              <EmptyTitle>Không có đám cưới nào</EmptyTitle>
              <EmptyDescription>{q || status !== "tat-ca" ? "Hãy thử từ khoá khác hoặc bỏ bộ lọc." : "Khi có cặp đôi tạo thiệp, đám cưới sẽ hiện ở đây."}</EmptyDescription>
              {(q || status !== "tat-ca") && <Button asChild variant="outline"><Link href="/quan-tri/dam-cuoi">Bỏ tìm và lọc</Link></Button>}
            </Empty>
          ) : (
            <>
              <p className="mb-3 text-muted-foreground">{total.toLocaleString("vi-VN")} đám cưới</p>
              <WeddingList items={items} />
              <div className="mt-6"><Pagination page={page} pages={pages} label="Phân trang đám cưới" href={(n) => weddingsHref({ q, status, page: n })} /></div>
            </>
          )
        }
      </AdminData>
    </>
  );
}
