"use client";

import { CircleCheck, CircleDashed, EyeOff } from "lucide-react";
import { useRef, useState, type MouseEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime, shortDate } from "@/lib/dates";
import { statuses } from "./filters";
import type { WeddingItem } from "./repository";
import { WeddingSheet } from "./wedding-sheet";

const badges = {
  "dang-mo": { variant: "success", icon: CircleCheck },
  "tam-an": { variant: "warning", icon: EyeOff },
  "chua-xuat-ban": { variant: "outline", icon: CircleDashed },
} as const;

export function StatusBadge({ status }: { status: WeddingItem["status"] }) {
  const { variant, icon: Icon } = badges[status];
  return <Badge variant={variant}><Icon aria-hidden="true" />{statuses[status]}</Badge>;
}

export const adminDate = (iso: string) => shortDate(iso).replaceAll(".", "/") || "Chưa có";
export const coupleName = (w: { couple: string }) => w.couple || "Chưa có tên";

const nameButton = "min-h-11 text-left font-medium text-primary underline underline-offset-4 wrap-anywhere";

/** Bảng trên máy tính, danh sách trên điện thoại. Bấm vào tên cặp đôi để xem chi tiết. */
export function WeddingList({ items }: { items: WeddingItem[] }) {
  const [opened, setOpened] = useState<WeddingItem | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const open = (w: WeddingItem) => (e: MouseEvent<HTMLButtonElement>) => {
    opener.current = e.currentTarget;
    setOpened(w);
  };
  return (
    <>
      <div className="overflow-hidden rounded-xl border border-border max-lg:hidden">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Cặp đôi</TableHead><TableHead>Tài khoản</TableHead><TableHead>Trạng thái</TableHead><TableHead>Ngày cưới</TableHead><TableHead className="text-right">Trả lời</TableHead><TableHead>Cập nhật</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {items.map((w) => (
              <TableRow key={w.id}>
                <TableCell><button type="button" className={nameButton} onClick={open(w)}>{coupleName(w)}</button></TableCell>
                <TableCell className="wrap-anywhere">{w.email}</TableCell>
                <TableCell><StatusBadge status={w.status} /></TableCell>
                <TableCell className="tabular-nums">{adminDate(w.date)}</TableCell>
                <TableCell className="text-right tabular-nums">{w.responses}</TableCell>
                <TableCell className="whitespace-nowrap tabular-nums">{w.updatedAt ? formatDateTime(w.updatedAt) : "Chưa có"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="border-t border-border lg:hidden">
        {items.map((w) => (
          <li key={w.id} className="border-b border-border py-3">
            <div className="flex items-start justify-between gap-3">
              <button type="button" className={nameButton} onClick={open(w)}>{coupleName(w)}</button>
              <div className="py-2"><StatusBadge status={w.status} /></div>
            </div>
            <p className="wrap-anywhere text-muted-foreground">{w.email}</p>
            <p className="text-sm text-muted-foreground">Ngày cưới {adminDate(w.date)}, {w.responses} câu trả lời</p>
          </li>
        ))}
      </ul>
      <WeddingSheet wedding={opened} onClose={() => setOpened(null)} onClosed={() => opener.current?.focus()} />
    </>
  );
}
