"use client";

import { CircleCheck, CircleX, Clock, PauseCircle, Store } from "lucide-react";
import Link from "next/link";
import { useRef, useState, type MouseEvent } from "react";
import { LogoLoader } from "@/components/logo-loader";
import { Pagination } from "@/components/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { GroupedList, GroupedRow, IconTile, rowAction } from "@/components/ui/grouped-list";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/dates";
import { AdminData } from "./admin-data";
import { IdentityCell } from "./identity-cell";
import { SearchFilters } from "./search-filters";
import { listStudios } from "./studio-actions";
import { studiosHref, studioViews, type StudioFilters } from "./studio-filters";
import { StudioSheet } from "./studio-sheet";
import type { StudioItem } from "./studios-repository";

const badges = {
  pending: { variant: "warning", icon: Clock, text: "Chờ duyệt" },
  approved: { variant: "success", icon: CircleCheck, text: "Đang hoạt động" },
  rejected: { variant: "destructive", icon: CircleX, text: "Chưa duyệt" },
  suspended: { variant: "destructive", icon: PauseCircle, text: "Tạm dừng" },
} as const;

export function StudioBadge({ status }: { status: StudioItem["status"] }) {
  const { variant, icon: Icon, text } = badges[status];
  return <Badge variant={variant}><Icon aria-hidden="true" />{text}</Badge>;
}

export function StudiosPanel({ filters }: { filters: StudioFilters }) {
  const { q, view } = filters;
  return (
    <>
      <SearchFilters action="/quan-tri/studio" label="Tìm studio theo tên, số điện thoại hoặc email" placeholder="Ví dụ: Studio Mây" q={q} status={view} statuses={studioViews} hrefOf={(v) => studiosHref({ q: "", view: v, page: 1 })} />
      <AdminData key={studiosHref(filters)} load={listStudios} input={filters} loading={<div className="flex flex-col gap-3"><LogoLoader />{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 rounded-3xl" />)}</div>}>
        {({ items, total, page, pages }) =>
          total === 0 ? (
            <Empty>
              <EmptyMedia><Store /></EmptyMedia>
              <EmptyTitle>{q ? "Không tìm thấy studio nào" : view === "cho-duyet" ? "Không có studio nào chờ duyệt" : "Chưa có studio nào ở mục này"}</EmptyTitle>
              <EmptyDescription>{q ? "Hãy thử từ khoá khác." : "Gửi địa chỉ trang Studio, đại lý (/studio) để họ đăng ký. Đăng ký mới sẽ hiện ở mục Chờ duyệt."}</EmptyDescription>
              {(q || view !== "tat-ca") && <Button asChild variant="outline"><Link href={studiosHref({ q: "", view: "tat-ca", page: 1 })}>Xem tất cả studio</Link></Button>}
            </Empty>
          ) : (
            <>
              <p className="mb-3 text-muted-foreground">{total.toLocaleString("vi-VN")} studio</p>
              <StudioList items={items} />
              <div className="mt-6"><Pagination page={page} pages={pages} label="Phân trang studio" href={(n) => studiosHref({ q, view, page: n })} /></div>
            </>
          )
        }
      </AdminData>
    </>
  );
}

function StudioList({ items }: { items: StudioItem[] }) {
  // Giữ lại studio vừa xem khi đóng, để nội dung không biến mất trong lúc tấm trượt xuống.
  const [selected, setSelected] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [changed, setChanged] = useState<Record<string, StudioItem>>({});
  const opener = useRef<HTMLButtonElement>(null);
  const studios = items.map((s) => changed[s.id] ?? s);
  const open = (s: StudioItem) => (e: MouseEvent<HTMLButtonElement>) => {
    opener.current = e.currentTarget;
    setSelected(s.id);
    setIsOpen(true);
  };
  const studio = studios.find((s) => s.id === selected);
  return (
    <>
      <div className="overflow-hidden rounded-3xl bg-background max-lg:hidden">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Studio</TableHead><TableHead>Khu vực</TableHead><TableHead className="text-right">Còn lượt</TableHead><TableHead className="text-right">Đã làm</TableHead><TableHead>Trạng thái</TableHead><TableHead className="max-xl:hidden">Đăng ký</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {studios.map((s) => (
              <TableRow key={s.id} className="hover:bg-muted/60">
                <IdentityCell name={s.name} note={s.email} onOpen={open(s)} />
                <TableCell><span className="block max-w-40 truncate">{s.area}</span></TableCell>
                <TableCell className="text-right tabular-nums">{s.credits.toLocaleString("vi-VN")}</TableCell>
                <TableCell className="text-right whitespace-nowrap tabular-nums">{s.made.toLocaleString("vi-VN")} thiệp</TableCell>
                <TableCell><StudioBadge status={s.status} /></TableCell>
                <TableCell className="whitespace-nowrap tabular-nums max-xl:hidden">{formatDateTime(s.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <GroupedList className="lg:hidden">
        {studios.map((s) => (
          <li key={s.id}>
            <button type="button" aria-haspopup="dialog" className={rowAction} onClick={open(s)}>
              <GroupedRow icon={<IconTile color="blue"><Store /></IconTile>} className="py-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{s.name}</span>
                  <span className="block truncate text-sm font-normal text-muted-foreground">{s.email}</span>
                  <span className="block truncate text-sm font-normal text-muted-foreground">{s.area}, còn {s.credits.toLocaleString("vi-VN")} lượt</span>
                  <span className="mt-1.5 flex"><StudioBadge status={s.status} /></span>
                </span>
              </GroupedRow>
            </button>
          </li>
        ))}
      </GroupedList>
      {studio && <StudioSheet key={studio.id} studio={studio} open={isOpen} onClose={() => setIsOpen(false)} onClosed={() => opener.current?.focus({ preventScroll: true })} onChanged={(s) => setChanged((c) => ({ ...c, [s.id]: s }))} />}
    </>
  );
}
