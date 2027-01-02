"use client";

import { Gem, Table2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ActionRow, GroupedList, GroupedRow, IconTile, rowAction } from "@/components/ui/grouped-list";
import { changeCredit } from "@/features/billing/actions";
import { PaymentCard, WaitingCard } from "@/features/billing/payment-card";
import { useOrderWatch } from "@/features/billing/use-order-watch";
import { ServerSwitch } from "@/features/publish/listing-switch";
import { formatDateTime } from "@/lib/dates";
import { formatMoney } from "@/lib/plans";
import { buyCredits, changeCreditOrder, type StudioResult, type StudioState } from "./actions";
import { perCredit } from "./schema";

type Props = { studio: Extract<StudioState, { state: "approved" }>; pending: boolean; error: string; run: (task: () => Promise<StudioResult>) => Promise<void>; onReload: () => void };

const results: Record<string, string> = { paid: "Đã cộng lượt", rejected: "Đã huỷ vì Wedora chưa thấy tiền", refunded: "Đã thu hồi" };
const many = (n: number) => `${n.toLocaleString("vi-VN")} lượt`;

/** Trang của studio đã được duyệt: số lượt còn lại, mua thêm, và các đơn trước. */
export function StudioCredits({ studio: s, pending, error, run, onReload }: Props) {
  const { order } = s;
  useOrderWatch(s.auto ? order : null, onReload);
  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-4xl bg-background p-6">
        <h2 className="font-semibold wrap-anywhere">{s.name}</h2>
        <p className="mt-1 text-display font-semibold tabular-nums">{many(s.credits)}</p>
        <p className="text-muted-foreground">Mỗi thiệp mới dùng một lượt khi xuất bản. Sửa thiệp đã có không tốn lượt.{s.handedOver > 0 && ` Bạn đã giao ${s.handedOver.toLocaleString("vi-VN")} thiệp cho cặp đôi.`}</p>
        {s.credits > 0 && <Button asChild size="lg" variant={order ? "outline" : "default"} className="mt-4 w-full"><Link href="/quan-ly-thiep">Tạo và quản lý thiệp</Link></Button>}
      </div>
      {s.credits === 0 && <GroupedList><li><Link href="/quan-ly-thiep" className={rowAction}><ActionRow color="plum" icon={<Table2 />} chevron>Quản lý thiệp đã tạo</ActionRow></Link></li></GroupedList>}

      {order?.status === "pending" ? (
        <PaymentCard key={order.id} name={many(order.credits)} order={order} auto={s.auto} payment={s.payment} pending={pending} onReported={() => run(() => changeCreditOrder(order.id, "reported"))} onCancel={() => run(() => changeCreditOrder(order.id, "cancelled"))} />
      ) : order?.status === "reported" ? (
        <WaitingCard name={many(order.credits)} order={order} auto={s.auto} onReload={onReload} />
      ) : (
        <section aria-labelledby="mua-luot">
          <h2 id="mua-luot" className="mb-2 pl-1 font-semibold">Mua thêm lượt</h2>
          {s.packs.length === 0 ? <p className="rounded-3xl bg-background p-5">Wedora chưa mở bán gói lượt. Hãy nhắn Wedora qua nút hỗ trợ để được báo giá.</p> : (
            <GroupedList>
              {s.packs.map((p) => (
                <li key={p.id}>
                  <GroupedRow icon={<IconTile color="gold"><Gem /></IconTile>} className="py-3">
                    <span className="min-w-0 flex-1"><span className="block font-medium">{many(p.credits)}</span><span className="block tabular-nums">{formatMoney(p.price)}</span><span className="block text-sm text-muted-foreground">{perCredit(p)}</span></span>
                    <Button variant="outline" disabled={pending} aria-label={`Mua ${many(p.credits)}`} onClick={() => run(() => buyCredits(p.id))}>Mua</Button>
                  </GroupedRow>
                </li>
              ))}
            </GroupedList>
          )}
        </section>
      )}
      {error && <p role="alert" className="rounded-3xl bg-background p-5 font-medium text-destructive">{error}</p>}

      {s.hideCredit !== null && (
        <ServerSwitch label="Ẩn dòng Tạo bằng Wedora" checked={s.hideCredit} change={(next) => changeCredit(next)} onChanged={onReload}>
          <p className="text-sm text-muted-foreground">Dòng này nằm ở cuối mọi thiệp bạn đang giữ. Đổi xong là khách thấy ngay.</p>
        </ServerSwitch>
      )}

      {s.history.length > 0 && (
        <section aria-labelledby="don-truoc">
          <h2 id="don-truoc" className="mb-2 pl-1 font-semibold">Đơn đã mua</h2>
          <ul className="overflow-hidden rounded-3xl bg-background">
            {s.history.map((o) => (
              <li key={o.id} className="ml-5 flex flex-wrap justify-between gap-x-4 border-t border-border py-3 pr-5 first:border-t-0">
                <span>{many(o.credits)}, {o.amount === 0 ? "Wedora tặng" : formatMoney(o.amount)}</span>
                <span className="text-muted-foreground">{results[o.status]}</span>
                <span className="w-full text-sm text-muted-foreground">{o.code}, {formatDateTime(o.createdAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
