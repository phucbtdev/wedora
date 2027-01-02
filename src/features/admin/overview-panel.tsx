"use client";

import { Banknote, CircleCheck, Flag, Gem, Landmark, Store } from "lucide-react";
import Link from "next/link";
import { LogoLoader } from "@/components/logo-loader";
import { Empty, EmptyDescription, EmptyTitle } from "@/components/ui/empty";
import { ActionRow, GroupedList, rowAction } from "@/components/ui/grouped-list";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/plans";
import { getOverview } from "./actions";
import { AdminData } from "./admin-data";
import { WeddingList } from "./wedding-list";

const count = (n: number) => n.toLocaleString("vi-VN");

/** Việc cần làm đứng trước, số liệu gom một khối, rồi tới vài thiệp mới nhất. */
export function OverviewPanel() {
  return (
    <AdminData load={getOverview} input={undefined} loading={<div className="flex flex-col gap-4"><LogoLoader /><Skeleton className="h-16 rounded-3xl" /><Skeleton className="h-44 rounded-3xl" /><Skeleton className="h-72 rounded-3xl" /></div>}>
      {(o) => {
        const todo = [
          o.orders > 0 && { href: "/quan-tri/goi", color: "gold", icon: <Gem />, text: `${count(o.orders)} đơn chờ kiểm tra tiền` },
          o.transfers > 0 && { href: "/quan-tri/goi/nhan-tien#sepay", color: "gold", icon: <Banknote />, text: `${count(o.transfers)} khoản tiền vào cần bạn xem` },
          o.studios > 0 && { href: "/quan-tri/studio", color: "blue", icon: <Store />, text: `${count(o.studios)} studio chờ duyệt` },
          o.reported > 0 && { href: "/quan-tri/dam-cuoi?trang-thai=bi-bao-cao", color: "red", icon: <Flag />, text: `${count(o.reported)} thiệp bị báo cáo, cần bạn xem` },
          !o.hasAccount && { href: "/quan-tri/goi/nhan-tien", color: "blue", icon: <Landmark />, text: "Nhập tài khoản nhận tiền để khách thấy mã QR" },
        ].filter((x) => x !== false);
        const numbers = [
          ["Thu tháng này", formatMoney(o.totals.monthAmount), `${count(o.totals.monthOrders)} đơn`],
          ["Thiệp đang mở", count(o.visible), `${count(o.fresh)} mới trong 7 ngày`],
          ["Tài khoản", count(o.users), "Đã từng đăng nhập"],
          ["Khách trả lời", count(o.responses), "Trên mọi thiệp"],
        ];
        return (
          <>
            {todo.length > 0 ? (
              <GroupedList aria-label="Việc cần làm">
                {todo.map((t) => <li key={t.href}><Link href={t.href} className={rowAction}><ActionRow color={t.color as "gold"} icon={t.icon} chevron>{t.text}</ActionRow></Link></li>)}
              </GroupedList>
            ) : <p className="flex min-h-14 items-center gap-3 rounded-3xl bg-background px-5"><CircleCheck aria-hidden="true" className="size-5 shrink-0 text-success" />Không có việc nào đang chờ bạn.</p>}
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 rounded-3xl bg-background p-5 lg:grid-cols-4">
              {numbers.map(([label, value, note]) => (
                <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="text-xl font-semibold tabular-nums">{value}</dd><dd className="text-sm text-muted-foreground">{note}</dd></div>
              ))}
            </dl>
            <div className="mt-6 mb-2 flex items-center justify-between gap-3 pl-1">
              <h2 className="font-semibold">Thiệp cập nhật gần đây</h2>
              <Link href="/quan-tri/dam-cuoi" aria-label="Xem tất cả đám cưới" className="flex min-h-11 items-center px-1 font-medium text-primary underline-offset-4 hover:underline">Xem tất cả</Link>
            </div>
            {o.recent.length > 0 ? <WeddingList items={o.recent} /> : <Empty><EmptyTitle>Chưa có thiệp nào</EmptyTitle><EmptyDescription>Khi có cặp đôi xuất bản thiệp, thiệp sẽ hiện ở đây.</EmptyDescription></Empty>}
          </>
        );
      }}
    </AdminData>
  );
}
