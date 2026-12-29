"use client";

import { EyeOff, MailOpen, UserCheck, Users } from "lucide-react";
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
    <AdminData load={getOverview} input={undefined} loading={<div className={grid}><LogoLoader />{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-44 rounded-3xl" />)}</div>}>
      {(o) => {
        const cards = [
          ["Tài khoản", <Users key="i" />, "blue", o.users, "Đã đăng nhập ít nhất một lần"],
          ["Thiệp đang mở", <MailOpen key="i" />, "green", o.visible, `${number.format(o.fresh)} thiệp mới trong 7 ngày qua`],
          ["Thiệp tạm ẩn", <EyeOff key="i" />, "gold", o.hidden, "Cặp đôi tự ẩn, khách chưa xem được"],
          ["Khách trả lời", <UserCheck key="i" />, "rose", o.responses, "Tổng câu trả lời trên mọi thiệp"],
        ] as const;
        return (
          <>
            <ul className={grid}>
              {cards.map(([label, icon, color, value, note]) => (
                <li key={label}><Card className="h-full"><CardHeader><IconTile color={color}>{icon}</IconTile><CardDescription className="mt-2">{label}</CardDescription><CardTitle>{number.format(value)}</CardTitle></CardHeader><CardFooter>{note}</CardFooter></Card></li>
              ))}
            </ul>
            <div className="mt-10 mb-4 flex flex-wrap items-center justify-between gap-3">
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
