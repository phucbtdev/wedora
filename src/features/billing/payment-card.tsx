"use client";

import { Check, Clock, Copy, Download, LoaderCircle, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/features/publish/share-link";
import { formatMoney } from "@/lib/plans";
import { site, zaloLink } from "@/lib/site";
import type { Payment } from "./actions";
import type { Order } from "./repository";

const ZaloButton = ({ children, primary }: { children: string; primary?: boolean }) => zaloLink && <Button asChild size="lg" variant={primary ? "default" : "outline"} className="w-full"><a href={zaloLink} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" className="size-5" />{children}</a></Button>;

function CopyLine({ label, value, copied = value }: { label: string; value: string; /** Chữ được chép khi khác chữ đang hiện */ copied?: string }) {
  const { state, copy } = useCopy(() => copied);
  return (
    <div className="flex min-h-14 items-center gap-3 border-t border-border py-2 first:border-t-0">
      <div className="min-w-0 flex-1">
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <dd className="font-semibold wrap-anywhere tabular-nums select-all">{value}</dd>
        {state === "failed" && <dd role="alert" className="text-sm">Trình duyệt chặn sao chép. Hãy nhấn giữ vào chữ ở trên.</dd>}
      </div>
      <Button variant="outline" size="icon" aria-label={state === "copied" ? `Đã sao chép ${label.toLowerCase()}` : `Sao chép ${label.toLowerCase()}`} onClick={copy}>{state === "copied" ? <Check className="size-5 text-success" /> : <Copy className="size-5" />}</Button>
    </div>
  );
}

type Props = { /** Tên gói */ name: string; order: Order; /** Gói tự mở khi tiền vào */ auto: boolean; payment: Payment | null; pending: boolean; onReported: () => void; onCancel: () => void };

/** Đơn chờ chuyển tiền: mã QR đã điền sẵn số tiền và nội dung, kèm từng dòng để chép tay. */
export function PaymentCard({ name, order, auto, payment, pending, onReported, onCancel }: Props) {
  const [asking, setAsking] = useState(false);
  return (
    <section aria-label="Chuyển khoản" className="flex flex-col gap-4">
      <div className="rounded-4xl bg-background p-5">
        <h2 className="text-xl font-semibold">Chuyển {formatMoney(order.amount)} cho gói {name}</h2>
        {payment ? (
          <>
            <p className="mt-1 text-muted-foreground">Mở ứng dụng ngân hàng và quét mã. Nếu đang xem trên điện thoại, hãy lưu ảnh rồi chọn quét từ thư viện ảnh.</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh PNG do máy chủ vẽ sẵn, nằm trong câu trả lời */}
            <img src={payment.qr} alt={`Mã QR chuyển ${formatMoney(order.amount)} cho ${payment.holder}`} width={260} height={260} className="mx-auto mt-3" />
            <Button asChild variant="outline" className="mx-auto mt-1 flex w-fit"><a href={payment.qr} download={`${order.code}.png`}><Download aria-hidden="true" className="size-5" />Lưu ảnh QR</a></Button>
            <dl className="mt-4">
              <CopyLine label="Nội dung chuyển khoản" value={order.code} />
              <CopyLine label="Số tiền" value={formatMoney(order.amount)} copied={String(order.amount)} />
              <CopyLine label={`Số tài khoản ${payment.bank}`} value={payment.account} />
              <div className="border-t border-border py-2"><dt className="text-sm text-muted-foreground">Chủ tài khoản</dt><dd className="font-semibold wrap-anywhere">{payment.holder}</dd></div>
            </dl>
            <p className="mt-2 rounded-2xl bg-grouped p-4 text-sm">Giữ nguyên nội dung <strong className="font-semibold">{order.code}</strong> để Wedora tìm đúng khoản chuyển của bạn.</p>
            {auto && <p role="status" className="mt-4 flex items-start gap-3"><LoaderCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 animate-spin text-primary motion-reduce:animate-none" /><span><strong className="font-semibold">Đang chờ tiền vào.</strong> Gói tự mở ở trang này sau khi tiền tới, thường trong vài phút.</span></p>}
          </>
        ) : (
          <>
            <p className="mt-1">Nhắn Zalo cho Wedora{site.zalo && ` (${site.zalo})`} kèm mã dưới đây để nhận thông tin chuyển khoản.</p>
            <dl className="mt-3"><CopyLine label="Mã đăng ký" value={order.code} /></dl>
          </>
        )}
      </div>
      {payment ? <Button size="lg" className="w-full" disabled={pending} onClick={onReported}>{pending ? "Đang gửi…" : "Tôi đã chuyển khoản"}</Button> : <ZaloButton primary>Nhắn Zalo cho Wedora</ZaloButton>}
      {asking ? (
        <div role="group" aria-label="Xác nhận huỷ đăng ký" className="flex flex-col gap-3 rounded-3xl bg-background p-5">
          <p>Bạn đã chuyển tiền rồi thì <strong className="font-semibold">đừng huỷ</strong>, hãy bấm “Tôi đã chuyển khoản”.</p>
          <Button autoFocus variant="outline" size="lg" disabled={pending} onClick={() => setAsking(false)}>Giữ đăng ký</Button>
          <Button variant="destructive" size="lg" disabled={pending} onClick={onCancel}>Huỷ đăng ký</Button>
        </div>
      ) : <Button variant="ghost" size="lg" className="w-full" onClick={() => setAsking(true)}>Huỷ hoặc đổi gói</Button>}
    </section>
  );
}

/** Khách đã báo chuyển tiền: chỉ còn chờ Wedora đối chiếu. */
export function WaitingCard({ name, order, auto, onReload }: { name: string; order: Order; auto: boolean; onReload: () => void }) {
  return (
    <section aria-label="Đang kiểm tra" className="flex flex-col gap-4">
      <div role="status" className="rounded-4xl bg-background p-6">
        <span aria-hidden="true" className="grid size-16 place-items-center rounded-3xl bg-warning/10 text-warning"><Clock className="size-8" /></span>
        <h2 className="mt-4 text-xl font-semibold">Wedora đang kiểm tra khoản chuyển</h2>
        <p className="mt-1">Gói {name} mở ngay khi Wedora thấy {formatMoney(order.amount)} với nội dung <strong className="font-semibold">{order.code}</strong>. Bạn cứ sửa thiệp trong lúc chờ.</p>
        {auto && <p className="mt-2">Trang này tự đổi khi gói mở. Quá 15 phút mà chưa thấy, hãy nhắn Zalo cho Wedora.</p>}
      </div>
      <Button asChild size="lg"><Link href="/tao-thiep">Sửa thiệp tiếp</Link></Button>
      <Button variant="outline" size="lg" onClick={onReload}>Kiểm tra lại</Button>
      <ZaloButton>Nhắn Zalo để được mở nhanh</ZaloButton>
    </section>
  );
}
