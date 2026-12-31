"use client";

import { EyeOff, Flag, Gem, MailOpen, UserCheck, Users } from "lucide-react";
import Link from "next/link";
import { LogoLoader } from "@/components/logo-loader";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyTitle } from "@/components/ui/empty";
import { IconTile } from "@/components/ui/grouped-list";
import { Skeleton } from "@/components/ui/skeleton";
import { getOverview } from "./actions";
import { AdminData } from "./admin-data";
import { WeddingList } from "./wedding-list";

const grid = "grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4";
const number = new Intl.NumberFormat("vi-VN");

export function OverviewPanel() {
  return (
    <AdminData load={getOverview} input={undefined} loading={<div className={grid}><LogoLoader />{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-36 rounded-3xl" />)}</div>}>
      {(o) => {
        const cards = [
          ["Tài khoản", <Users key="i" />, "blue", o.users, "Đã từng đăng nhập"],
          ["Thiệp đang mở", <MailOpen key="i" />, "green", o.visible, `${number.format(o.fresh)} mới trong 7 ngày`],
          ["Thiệp không mở", <EyeOff key="i" />, "gold", o.hidden, "Tự ẩn hoặc bị khoá"],
          ["Khách trả lời", <UserCheck key="i" />, "rose", o.responses, "Trên mọi thiệp"],
        ] as const;
        return (
          <>
            {o.orders > 0 && (
              <Link href="/quan-tri/goi" className="mb-4 flex min-h-14 items-center gap-3 rounded-3xl bg-background px-5 font-medium text-warning hover:underline">
                <Gem aria-hidden="true" className="size-5 shrink-0" />{number.format(o.orders)} đơn chờ kiểm tra tiền
              </Link>
            )}
            {o.reported > 0 && (
              <Link href="/quan-tri/dam-cuoi?trang-thai=bi-bao-cao" className="mb-4 flex min-h-14 items-center gap-3 rounded-3xl bg-background px-5 font-medium text-destructive hover:underline">
                <Flag aria-hidden="true" className="size-5 shrink-0" />{number.format(o.reported)} thiệp bị báo cáo, cần bạn xem
              </Link>
            )}
            <ul className={grid}>
              {cards.map(([label, icon, color, value, note]) => (
                <li key={label}><Card className="h-full gap-1"><CardHeader className="gap-2"><span className="flex items-center gap-3 max-sm:flex-col max-sm:items-start"><IconTile color={color}>{icon}</IconTile><CardDescription>{label}</CardDescription></span><CardTitle>{number.format(value)}</CardTitle></CardHeader><CardFooter>{note}</CardFooter></Card></li>
              ))}
            </ul>
            <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">Thiệp cập nhật gần đây</h2>
              <Button asChild variant="outline"><Link href="/quan-tri/dam-cuoi">Xem tất cả đám cưới</Link></Button>
            </div>
            {o.recent.length > 0 ? <WeddingList items={o.recent} /> : <Empty><EmptyTitle>Chưa có thiệp nào</EmptyTitle><EmptyDescription>Khi có cặp đôi xuất bản thiệp, thiệp sẽ hiện ở đây.</EmptyDescription></Empty>}
          </>
        );
      }}
    </AdminData>
  );
}
