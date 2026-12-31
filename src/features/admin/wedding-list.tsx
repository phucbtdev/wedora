"use client";

import { CircleCheck, CircleDashed, EyeOff, Flag, Heart, Lock } from "lucide-react";
import { useRef, useState, type MouseEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { GroupedList, GroupedRow, IconTile, rowAction } from "@/components/ui/grouped-list";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime, shortDate } from "@/lib/dates";
import { statuses } from "./filters";
import type { WeddingItem } from "./repository";
import { IdentityCell } from "./identity-cell";
import { WeddingSheet } from "./wedding-sheet";

const badges = {
  "dang-mo": { variant: "success", icon: CircleCheck },
  "tam-an": { variant: "warning", icon: EyeOff },
  "chua-xuat-ban": { variant: "outline", icon: CircleDashed },
  "dang-khoa": { variant: "destructive", icon: Lock },
} as const;

export function StatusBadge({ status }: { status: WeddingItem["status"] }) {
  const { variant, icon: Icon } = badges[status];
  return <Badge variant={variant}><Icon aria-hidden="true" />{statuses[status]}</Badge>;
}

const Badges = ({ wedding: w, className }: { wedding: WeddingItem; className: string }) => (
  <span className={`flex gap-1.5 ${className}`}><StatusBadge status={w.status} />{w.reports > 0 && <Badge variant="destructive"><Flag aria-hidden="true" />{w.reports} báo cáo</Badge>}</span>
);

export const adminDate = (iso: string) => shortDate(iso).replaceAll(".", "/") || "Chưa có";
export const coupleName = (w: { couple: string }) => w.couple || "Chưa có tên";

/** Bảng trên máy tính, danh sách trên điện thoại. Bấm vào tên cặp đôi để xem chi tiết. */
export function WeddingList({ items }: { items: WeddingItem[] }) {
  // Giữ lại đám cưới vừa xem khi đóng, để nội dung không biến mất trong lúc tấm trượt xuống.
  const [selected, setSelected] = useState<WeddingItem | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  // Đổi xong thì cập nhật đúng dòng đó, không tải lại cả danh sách làm mất chỗ đang xem.
  const [changed, setChanged] = useState<Record<string, WeddingItem>>({});
  const weddings = items.map((w) => changed[w.id] ?? w);
  const opener = useRef<HTMLButtonElement>(null);
  const open = (w: WeddingItem) => (e: MouseEvent<HTMLButtonElement>) => {
    opener.current = e.currentTarget;
    setSelected(w);
    setIsOpen(true);
  };
  return (
    <>
      <div className="overflow-hidden rounded-3xl bg-background max-lg:hidden">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Cặp đôi</TableHead><TableHead>Trạng thái</TableHead><TableHead>Ngày cưới</TableHead><TableHead className="text-right">Trả lời</TableHead><TableHead className="max-xl:hidden">Cập nhật</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {weddings.map((w) => (
              <TableRow key={w.id} className="hover:bg-muted/60">
                <IdentityCell name={coupleName(w)} note={w.email} onOpen={open(w)} />
                <TableCell><Badges wedding={w} className="flex-nowrap" /></TableCell>
                <TableCell className="whitespace-nowrap tabular-nums">{adminDate(w.date)}</TableCell>
                <TableCell className="text-right tabular-nums">{w.responses}</TableCell>
                <TableCell className="whitespace-nowrap tabular-nums max-xl:hidden">{w.updatedAt ? formatDateTime(w.updatedAt) : "Chưa có"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <GroupedList className="lg:hidden">
        {weddings.map((w) => (
          <li key={w.id}>
            <button type="button" aria-haspopup="dialog" className={rowAction} onClick={open(w)}>
              <GroupedRow icon={<IconTile color="rose"><Heart /></IconTile>} className="py-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{coupleName(w)}</span>
                  <span className="block truncate text-sm font-normal text-muted-foreground">{w.email}</span>
                  <span className="block text-sm font-normal text-muted-foreground">Cưới {adminDate(w.date)}, {w.responses} câu trả lời</span>
                  <Badges wedding={w} className="mt-1.5 flex-wrap" />
                </span>
              </GroupedRow>
            </button>
          </li>
        ))}
      </GroupedList>
      <WeddingSheet onChanged={(w) => setChanged((c) => ({ ...c, [w.id]: w }))} wedding={selected} open={isOpen} onClose={() => setIsOpen(false)} onClosed={() => opener.current?.focus({ preventScroll: true })} />
    </>
  );
}
