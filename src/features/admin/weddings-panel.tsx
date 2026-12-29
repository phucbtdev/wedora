"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { LogoLoader } from "@/components/logo-loader";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { listWeddings } from "./actions";
import { AdminData } from "./admin-data";
import { statuses, weddingsHref, type Filters, type Status } from "./filters";
import { WeddingList } from "./wedding-list";

export function WeddingsPanel({ filters }: { filters: Filters }) {
  const { q, status } = filters;
  return (
    <>
      <Form action="/quan-tri/dam-cuoi" className="flex max-w-xl items-end gap-3">
        <div className="min-w-0 flex-1">
          <Label htmlFor="tim-dam-cuoi">Tìm đám cưới</Label>
          <Input key={q} id="tim-dam-cuoi" type="search" name="q" defaultValue={q} maxLength={200} placeholder="Ví dụ: Ngọc Tiền" aria-describedby="tim-goi-y" className="mt-1.5" />
        </div>
        {status !== "tat-ca" && <input type="hidden" name="trang-thai" value={status} />}
        <Button type="submit" size="lg">Tìm</Button>
      </Form>
      <p id="tim-goi-y" className="mt-1.5 text-sm text-muted-foreground">Nhập tên, email hoặc dán link thiệp.</p>
      <nav aria-label="Lọc theo trạng thái" className="my-5">
        <ul className="flex flex-wrap gap-2">
          {(Object.keys(statuses) as Status[]).map((s) => (
            <li key={s}><Link href={weddingsHref({ q, status: s, page: 1 })} aria-current={s === status ? "true" : undefined} className="flex min-h-11 items-center rounded-full glass-control px-4 font-medium hover:brightness-95 aria-[current]:bg-none aria-[current]:bg-primary aria-[current]:font-semibold aria-[current]:text-primary-foreground">{statuses[s]}</Link></li>
          ))}
        </ul>
      </nav>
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
              <p className="mb-3 text-muted-foreground">{total} đám cưới</p>
              <WeddingList items={items} />
              <div className="mt-6"><Pagination page={page} pages={pages} label="Phân trang đám cưới" href={(n) => weddingsHref({ q, status, page: n })} /></div>
            </>
          )
        }
      </AdminData>
    </>
  );
}
