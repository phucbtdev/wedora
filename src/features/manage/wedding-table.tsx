"use client";

import { ArrowDown, ArrowUp, CircleCheck, Ellipsis, ExternalLink, EyeOff, Globe, Heart, Lock, Pencil } from "lucide-react";
import Link from "next/link";
import type { MouseEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { GroupedList, GroupedRow, IconTile, rowAction } from "@/components/ui/grouped-list";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { newsOf, type PublishedWedding } from "@/features/publish/weddings";
import { formatDateTime, shortDate } from "@/lib/dates";
import { findTemplate } from "@/templates";
import { manageHref, sorts, type Sort, type View } from "./filters";

type Props = { items: PublishedWedding[]; view: View; pending: boolean; onOpen: (w: PublishedWedding) => (e: MouseEvent<HTMLButtonElement>) => void; onEdit: (w: PublishedWedding) => void };

const weddingDate = (w: PublishedWedding) => shortDate(w.date).replaceAll(".", "/") || "Chưa có";
const iconButton = "grid size-11 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-primary [&>svg]:size-5";

const Status = ({ wedding: { visible, listed, locked } }: { wedding: PublishedWedding }) => (
  <span className="flex flex-wrap gap-1.5">
    {locked ? <Badge variant="destructive"><Lock aria-hidden="true" />Bị khoá</Badge> : visible ? <Badge variant="success"><CircleCheck aria-hidden="true" />Đang mở</Badge> : <Badge variant="warning"><EyeOff aria-hidden="true" />Tạm ẩn</Badge>}
    {visible && listed && <Badge><Globe aria-hidden="true" />Công khai</Badge>}
  </span>
);

function SortHead({ column, view, className }: { column: Sort; view: View; className?: string }) {
  const active = view.sort === column;
  const down = active ? !view.down : sorts[column].down;
  const Arrow = view.down ? ArrowDown : ArrowUp;
  return (
    <TableHead aria-sort={active ? (view.down ? "descending" : "ascending") : undefined} className={className}>
      <Link href={manageHref({ ...view, sort: column, down })} replace scroll={false} className={`inline-flex min-h-11 items-center gap-1 hover:text-foreground ${active ? "font-semibold text-foreground" : ""}`}>
        {sorts[column].label}
        {active && <Arrow aria-hidden="true" className="size-4" />}
      </Link>
    </TableHead>
  );
}

/** Bảng trên máy tính, danh sách trên điện thoại. */
export function WeddingTable({ items, view, pending, onOpen, onEdit }: Props) {
  return (
    <>
      <div className="overflow-hidden rounded-3xl bg-background max-lg:hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <SortHead column="ten" view={view} /><TableHead className="max-xl:hidden">Mẫu</TableHead><TableHead>Trạng thái</TableHead><SortHead column="ngay-cuoi" view={view} />
              <SortHead column="tra-loi" view={view} className="text-right" /><SortHead column="cap-nhat" view={view} /><TableHead><span className="sr-only">Việc cần làm</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((w) => (
              <TableRow key={w.weddingId} className="hover:bg-muted/60">
                <TableCell className="max-w-[320px] min-w-[220px]">
                  <button type="button" aria-haspopup="dialog" onClick={onOpen(w)} className="min-h-11 text-left wrap-anywhere">
                    <span className="block font-medium text-primary underline underline-offset-4">{w.couple}</span>
                    <span className="block text-sm text-muted-foreground">/{w.slug}</span>
                  </button>
                </TableCell>
                <TableCell className="whitespace-nowrap max-xl:hidden">{findTemplate(w.templateId).name}</TableCell>
                <TableCell><Status wedding={w} /></TableCell>
                <TableCell className="tabular-nums">{weddingDate(w)}</TableCell>
                <TableCell className="text-right tabular-nums"><Link href={`/khach-moi?thiep=${w.weddingId}`} aria-label={`${w.responses} câu trả lời của ${w.couple}${newsOf(w) ? `, ${newsOf(w)} mới` : ""}`} className="inline-flex min-h-11 min-w-11 items-center justify-end font-medium text-primary underline underline-offset-4">{w.responses}</Link>{newsOf(w) > 0 && <span aria-hidden="true" className="block text-sm font-medium text-primary">{newsOf(w)} mới</span>}</TableCell>
                <TableCell className="whitespace-nowrap tabular-nums">{formatDateTime(w.updatedAt)}</TableCell>
                <TableCell className="pl-0">
                  <div className="flex justify-end">
                    <button type="button" disabled={pending} title="Sửa thiệp" aria-label={`Sửa thiệp ${w.couple}`} onClick={() => onEdit(w)} className={iconButton}><Pencil aria-hidden="true" /></button>
                    {w.visible ? <a href={`/${w.slug}`} target="_blank" rel="noreferrer" title="Xem thiệp" aria-label={`Xem thiệp ${w.couple}`} className={iconButton}><ExternalLink aria-hidden="true" /></a> : <span className="size-11" />}
                    <button type="button" aria-haspopup="dialog" title="Việc khác" aria-label={`Việc khác với thiệp ${w.couple}`} onClick={onOpen(w)} className={iconButton}><Ellipsis aria-hidden="true" /></button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <GroupedList className="lg:hidden">
        {items.map((w) => (
          <li key={w.weddingId}>
            <button type="button" aria-haspopup="dialog" className={rowAction} onClick={onOpen(w)}>
              <GroupedRow icon={<IconTile color={w.visible ? "rose" : "gray"}><Heart /></IconTile>} className="flex-wrap gap-y-1.5 py-3">
                <span className="min-w-0 flex-1 basis-44">
                  <span className="block wrap-anywhere">{w.couple}</span>
                  <span className="block text-sm font-normal wrap-anywhere text-muted-foreground">/{w.slug}</span>
                  <span className="block text-sm font-normal text-muted-foreground">Cưới {weddingDate(w)}, {w.responses} câu trả lời{newsOf(w) > 0 && <span className="font-medium text-primary">, {newsOf(w)} mới</span>}</span>
                </span>
                <Status wedding={w} />
              </GroupedRow>
            </button>
          </li>
        ))}
      </GroupedList>
    </>
  );
}
