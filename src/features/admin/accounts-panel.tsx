"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { LogoLoader } from "@/components/logo-loader";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { accountsHref, accountStatuses, type AccountFilters } from "./account-filters";
import { AccountList } from "./account-list";
import { listAccounts } from "./actions";
import { AdminData } from "./admin-data";
import { SearchFilters } from "./search-filters";

export function AccountsPanel({ filters }: { filters: AccountFilters }) {
  const { q, status } = filters;
  return (
    <>
      <SearchFilters action="/quan-tri/tai-khoan" label="Tìm tài khoản" hint="Nhập tên hoặc email, không cần gõ dấu." placeholder="Ví dụ: ngoc tien" q={q} status={status} statuses={accountStatuses} hrefOf={(s) => accountsHref({ q, status: s, page: 1 })} />
      <AdminData key={accountsHref(filters)} load={listAccounts} input={filters} loading={<div className="flex flex-col gap-3"><LogoLoader />{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16 rounded-3xl" />)}</div>}>
        {({ items, total, page, pages }) =>
          total === 0 ? (
            <Empty>
              <EmptyMedia><Search /></EmptyMedia>
              <EmptyTitle>Không có tài khoản nào</EmptyTitle>
              <EmptyDescription>{!q && status === "dang-khoa" ? "Chưa có tài khoản nào bị khoá." : "Hãy thử từ khoá khác hoặc bỏ bộ lọc."}</EmptyDescription>
              <Button asChild variant="outline"><Link href="/quan-tri/tai-khoan">Xem mọi tài khoản</Link></Button>
            </Empty>
          ) : (
            <>
              <p className="mb-3 text-muted-foreground">{total.toLocaleString("vi-VN")} tài khoản</p>
              <AccountList items={items} />
              <div className="mt-6"><Pagination page={page} pages={pages} label="Phân trang tài khoản" href={(n) => accountsHref({ q, status, page: n })} /></div>
            </>
          )
        }
      </AdminData>
    </>
  );
}
