"use client";

import { Banknote, CircleCheck, CircleDashed, CircleX, Clock, Gem, Undo2 } from "lucide-react";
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
import { formatMoney } from "@/lib/plans";
import { AdminData } from "./admin-data";
import { IdentityCell } from "./identity-cell";
import { listOrders } from "./order-actions";
import { ordersHref, orderViews, type OrderFilters } from "./order-filters";
import { OrderSheet } from "./order-sheet";
import type { OrderItem } from "./orders-repository";
import { SearchFilters } from "./search-filters";

const badges = {
  reported: { variant: "warning", icon: Clock, text: "Chờ kiểm tra" },
  pending: { variant: "outline", icon: CircleDashed, text: "Chưa chuyển" },
  paid: { variant: "success", icon: CircleCheck, text: "Đã mở gói" },
  cancelled: { variant: "outline", icon: CircleX, text: "Khách huỷ" },
  rejected: { variant: "destructive", icon: CircleX, text: "Đã huỷ" },
  refunded: { variant: "destructive", icon: Undo2, text: "Đã thu hồi" },
} as const;

export function OrderBadge({ status }: { status: OrderItem["status"] }) {
  const { variant, icon: Icon, text } = badges[status];
  return <Badge variant={variant}><Icon aria-hidden="true" />{text}</Badge>;
}

export const orderMoney = (o: OrderItem) => (o.amount === 0 ? "Tặng" : formatMoney(o.amount));
const customer = (o: OrderItem) => o.email || "Tài khoản đã xoá";

export function OrdersPanel({ filters }: { filters: OrderFilters }) {
  const { q, view } = filters;
  return (
    <>
      <SearchFilters action="/quan-tri/goi" label="Tìm đơn theo mã chuyển khoản hoặc email" placeholder="Ví dụ: WEDORA7K3M9Q" q={q} status={view} statuses={orderViews} hrefOf={(v) => ordersHref({ q: "", view: v, page: 1 })} />
      <AdminData key={ordersHref(filters)} load={listOrders} input={filters} loading={<div className="flex flex-col gap-3"><LogoLoader />{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-3xl" />)}</div>}>
        {({ items, total, page, pages }) => (
          total === 0 ? (
              <Empty>
                <EmptyMedia><Gem /></EmptyMedia>
                <EmptyTitle>{q ? "Không tìm thấy đơn nào" : view === "cho-kiem-tra" ? "Không có đơn nào chờ kiểm tra" : "Chưa có đơn nào ở mục này"}</EmptyTitle>
                <EmptyDescription>{q ? "Hãy kiểm tra lại mã hoặc email." : "Khi khách báo đã chuyển khoản, đơn sẽ hiện ở mục Chờ kiểm tra."}</EmptyDescription>
                {(q || view !== "tat-ca") && <Button asChild variant="outline"><Link href={ordersHref({ q: "", view: "tat-ca", page: 1 })}>Xem tất cả đơn</Link></Button>}
              </Empty>
            ) : (
              <>
                <p className="mb-3 text-muted-foreground">{total.toLocaleString("vi-VN")} đơn</p>
                <OrderList items={items} />
                <div className="mt-6"><Pagination page={page} pages={pages} label="Phân trang đơn" href={(n) => ordersHref({ q, view, page: n })} /></div>
              </>
            )
        )}
      </AdminData>
    </>
  );
}

function OrderList({ items }: { items: OrderItem[] }) {
  // Giữ lại đơn vừa xem khi đóng, để nội dung không biến mất trong lúc tấm trượt xuống.
  const [selected, setSelected] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [changed, setChanged] = useState<Record<string, OrderItem>>({});
  const opener = useRef<HTMLButtonElement>(null);
  const orders = items.map((o) => changed[o.id] ?? o);
  const open = (o: OrderItem) => (e: MouseEvent<HTMLButtonElement>) => {
    opener.current = e.currentTarget;
    setSelected(o.id);
    setIsOpen(true);
  };
  const order = orders.find((o) => o.id === selected);
  return (
    <>
      <div className="overflow-hidden rounded-3xl bg-background max-lg:hidden">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Mã đơn</TableHead><TableHead>Gói</TableHead><TableHead className="text-right">Số tiền</TableHead><TableHead>Trạng thái</TableHead><TableHead className="max-xl:hidden">Đăng ký</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((o) => (
              <TableRow key={o.id} className="hover:bg-muted/60">
                <IdentityCell name={o.code} note={customer(o)} onOpen={open(o)} />
                <TableCell className="whitespace-nowrap">{o.planName}</TableCell>
                <TableCell className="text-right whitespace-nowrap tabular-nums">{orderMoney(o)}</TableCell>
                <TableCell><OrderBadge status={o.status} /></TableCell>
                <TableCell className="whitespace-nowrap tabular-nums max-xl:hidden">{formatDateTime(o.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <GroupedList className="lg:hidden">
        {orders.map((o) => (
          <li key={o.id}>
            <button type="button" aria-haspopup="dialog" className={rowAction} onClick={open(o)}>
              <GroupedRow icon={<IconTile color="gold"><Banknote /></IconTile>} className="py-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{o.code}</span>
                  <span className="block truncate text-sm font-normal text-muted-foreground">{customer(o)}</span>
                  <span className="block text-sm font-normal text-muted-foreground">{o.planName}, {orderMoney(o)}</span>
                  <span className="mt-1.5 flex"><OrderBadge status={o.status} /></span>
                </span>
              </GroupedRow>
            </button>
          </li>
        ))}
      </GroupedList>
      {order && <OrderSheet key={order.id} order={order} open={isOpen} onClose={() => setIsOpen(false)} onClosed={() => opener.current?.focus({ preventScroll: true })} onChanged={(o) => setChanged((c) => ({ ...c, [o.id]: o }))} />}
    </>
  );
}
