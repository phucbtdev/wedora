"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { getOverview } from "./actions";
import { AdminData } from "./admin-data";
import { WeddingList } from "./wedding-list";

const grid = "grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4";
const number = new Intl.NumberFormat("vi-VN");

export function OverviewPanel() {
  return (
    <AdminData load={getOverview} input={undefined} loading={<div className={grid}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-36" />)}</div>}>
      {(o) => {
        const cards = [
          ["Tài khoản", o.users, "Đã đăng nhập ít nhất một lần"],
          ["Thiệp đang mở", o.visible, `${number.format(o.fresh)} thiệp mới trong 7 ngày qua`],
          ["Thiệp tạm ẩn", o.hidden, "Cặp đôi tự ẩn, khách chưa xem được"],
          ["Khách trả lời", o.responses, "Tổng câu trả lời trên mọi thiệp"],
        ] as const;
        return (
          <>
            <ul className={grid}>
              {cards.map(([label, value, note]) => (
                <li key={label}><Card className="h-full"><CardHeader><CardDescription>{label}</CardDescription><CardTitle>{number.format(value)}</CardTitle></CardHeader><CardFooter>{note}</CardFooter></Card></li>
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
