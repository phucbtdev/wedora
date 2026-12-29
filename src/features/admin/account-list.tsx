"use client";

import { CircleCheck, Lock, ShieldCheck } from "lucide-react";
import { useRef, useState, type MouseEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { GroupedList, GroupedRow, rowAction } from "@/components/ui/grouped-list";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar } from "@/features/publish/avatar";
import { formatDateTime } from "@/lib/dates";
import { AccountSheet } from "./account-sheet";
import type { AccountItem } from "./accounts-repository";

export function AccountBadge({ account }: { account: AccountItem }) {
  if (account.locked) return <Badge variant="warning"><Lock aria-hidden="true" />Đang khoá</Badge>;
  if (account.admin) return <Badge variant="success"><ShieldCheck aria-hidden="true" />Quản trị</Badge>;
  return <Badge><CircleCheck aria-hidden="true" />Thường</Badge>;
}

export const accountName = (a: AccountItem) => `${a.name || a.email}${a.self ? " (bạn)" : ""}`;
export const lastSeen = (a: AccountItem) => (a.lastSignInAt ? formatDateTime(a.lastSignInAt) : "Chưa có");

/** Bảng trên máy tính, danh sách trên điện thoại. Bấm vào tên để xem chi tiết và đổi quyền. */
export function AccountList({ items }: { items: AccountItem[] }) {
  // Đổi xong thì cập nhật đúng dòng đó, không tải lại cả danh sách làm mất chỗ đang xem.
  const [changed, setChanged] = useState<Record<string, AccountItem>>({});
  const [deleted, setDeleted] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const accounts = items.map((a) => changed[a.id] ?? a);
  const shown = accounts.filter((a) => !deleted.includes(a.id));
  const open = (a: AccountItem) => (e: MouseEvent<HTMLButtonElement>) => {
    opener.current = e.currentTarget;
    setSelectedId(a.id);
    setIsOpen(true);
  };
  return (
    <>
      {deleted.length > 0 && <p role="status" className="mb-3 font-medium wrap-anywhere">Đã xoá tài khoản {accounts.find((a) => a.id === deleted.at(-1))?.email}.</p>}
      <div className="overflow-hidden rounded-3xl bg-background max-lg:hidden">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Tên</TableHead><TableHead>Email</TableHead><TableHead>Trạng thái</TableHead><TableHead className="text-right">Đám cưới</TableHead><TableHead>Đăng nhập gần nhất</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((a) => (
              <TableRow key={a.id}>
                <TableCell><span className="flex items-center gap-3"><Avatar account={a} /><button type="button" className="min-h-11 text-left font-medium text-primary underline underline-offset-4 wrap-anywhere" onClick={open(a)}>{accountName(a)}</button></span></TableCell>
                <TableCell className="wrap-anywhere">{a.email}</TableCell>
                <TableCell><AccountBadge account={a} /></TableCell>
                <TableCell className="text-right tabular-nums">{a.weddings}</TableCell>
                <TableCell className="whitespace-nowrap tabular-nums">{lastSeen(a)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <GroupedList className="lg:hidden">
        {shown.map((a) => (
          <li key={a.id}>
            <button type="button" aria-haspopup="dialog" className={rowAction} onClick={open(a)}>
              <GroupedRow icon={<Avatar account={a} />} className="flex-wrap gap-y-1 py-3">
                <span className="min-w-0 flex-1 basis-40">
                  <span className="block wrap-anywhere">{accountName(a)}</span>
                  {a.name && <span className="block text-sm font-normal wrap-anywhere text-muted-foreground">{a.email}</span>}
                  <span className="block text-sm font-normal text-muted-foreground">{a.weddings} đám cưới</span>
                </span>
                <AccountBadge account={a} />
              </GroupedRow>
            </button>
          </li>
        ))}
      </GroupedList>
      <AccountSheet
        account={accounts.find((a) => a.id === selectedId) ?? null}
        open={isOpen}
        onClose={() => setIsOpen(false)}
        onClosed={() => opener.current?.focus({ preventScroll: true })}
        onDeleted={(a) => { setIsOpen(false); setDeleted((ids) => [...ids, a.id]); }}
        onChanged={(a) => setChanged((c) => ({ ...c, [a.id]: a }))}
      />
    </>
  );
}
