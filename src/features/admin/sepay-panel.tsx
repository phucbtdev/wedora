"use client";

import { Check, CircleAlert, CircleCheck, Copy } from "lucide-react";
import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { GroupedList, GroupedRow, IconTile } from "@/components/ui/grouped-list";
import { Skeleton } from "@/components/ui/skeleton";
import { SwitchRow } from "@/components/ui/switch";
import type { TransferResult } from "@/features/billing/sepay";
import type { SepayView, Transfer } from "@/features/billing/sepay-repository";
import { useCopy } from "@/features/publish/share-link";
import { formatDateTime } from "@/lib/dates";
import { formatMoney } from "@/lib/plans";
import { AdminData } from "./admin-data";
import { ordersHref } from "./order-filters";
import { getSepay, reviewTransfer, saveSepayKey, switchSepay, type SepayResult } from "./sepay-actions";

const explain: Record<TransferResult, (t: Transfer) => string> = {
  opened: () => "Đủ tiền, đã tự mở gói.",
  over: (t) => `Đã mở gói. Khách chuyển dư ${formatMoney(t.amount - (t.order?.amount ?? t.amount))}, hãy chuyển trả.`,
  short: (t) => `Thiếu ${formatMoney((t.order?.amount ?? t.amount) - t.amount)}, gói chưa mở. Hãy liên hệ khách.`,
  off: () => "Đủ tiền, nhưng lúc đó đang tắt tự mở gói. Hãy mở gói trong đơn.",
  closed: () => "Đơn đã xử lý từ trước hoặc thiệp đã đổi gói. Hãy xem khách có chuyển hai lần không.",
  gone: () => "Khách đã xoá thiệp. Hãy liên hệ khách để trả lại tiền.",
  unmatched: () => "Không rõ của đơn nào. Hãy so nội dung với các đơn đang chờ.",
};

export const SepayPanel = () => (
  <section aria-labelledby="sepay" className="mt-8 max-w-4xl">
    <h2 id="sepay" className="mb-2 pl-1 font-semibold">Tự xác nhận tiền qua SePay</h2>
    <AdminData load={getSepay} input={undefined} loading={<Skeleton className="h-72 rounded-3xl" />}>{(view) => <Sepay initial={view} />}</AdminData>
  </section>
);

function Sepay({ initial }: { initial: SepayView }) {
  const [view, setView] = useState(initial);
  const [editing, setEditing] = useState(initial.keyEnd === null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const run = (task: () => Promise<SepayResult>, after?: () => void) =>
    start(async () => {
      setError("");
      try {
        const result = await task();
        if (!result.ok) return setError(result.message);
        setView(result.view);
        after?.();
      } catch {
        setError("Chưa lưu được. Hãy kiểm tra mạng rồi thử lại.");
      }
    });
  const { keyEnd, lastSeenAt, review, recent } = view;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 rounded-3xl bg-background p-5">
        <SwitchRow checked={view.enabled} disabled={pending || keyEnd === null} onChange={(e) => run(() => switchSepay(e.target.checked))}>Tự mở gói khi tiền vào</SwitchRow>
        <p className="text-muted-foreground">{view.enabled ? "Khách chuyển đủ tiền và đúng nội dung thì gói tự mở. Các khoản khác hiện bên dưới để bạn xem." : keyEnd ? "Đang tắt: bạn tự so sao kê và mở gói. Tiền vào vẫn được ghi lại bên dưới." : "Hãy kết nối SePay theo các bước dưới đây rồi bật."}</p>
        {keyEnd && (
          <p className="flex items-center gap-2 font-medium">
            {lastSeenAt ? <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-success" /> : <CircleAlert aria-hidden="true" className="size-5 shrink-0 text-warning" />}
            {lastSeenAt ? `Đã kết nối, tin gần nhất lúc ${formatDateTime(lastSeenAt)}` : "Chưa nhận được tin nào từ SePay"}
          </p>
        )}
        {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
      </div>
      {editing ? (
        <Setup pending={pending} replacing={keyEnd !== null} onCancel={() => setEditing(false)} onSave={(key) => run(() => saveSepayKey(key), () => setEditing(false))} />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-background p-5">
          <p>Khoá bí mật đang dùng: <span className="font-semibold">••••{keyEnd}</span></p>
          <Button variant="outline" onClick={() => setEditing(true)}>Xem cách kết nối, đổi khoá</Button>
        </div>
      )}
      {review.length > 0 && <Transfers title="Khoản tiền cần bạn xem" items={review} pending={pending} onReview={(id) => run(() => reviewTransfer(id))} />}
      {recent.length > 0 && <Transfers title="Khoản tiền đã xong" items={recent} />}
      {keyEnd && review.length + recent.length === 0 && <p className="rounded-3xl bg-background p-5 text-muted-foreground">Chưa có khoản tiền nào liên quan tới Wedora. Các khoản khác trong tài khoản không được lưu lại.</p>}
    </div>
  );
}

function Setup({ pending, replacing, onCancel, onSave }: { pending: boolean; replacing: boolean; onCancel: () => void; onSave: (key: string) => void }) {
  const [key, setKey] = useState("");
  const address = `${window.location.origin}/api/sepay`;
  const { state, copy } = useCopy(() => address);
  const submit = (e: FormEvent) => { e.preventDefault(); onSave(key); };
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-3xl bg-background p-5">
      <ol className="flex list-decimal flex-col gap-3 pl-5">
        <li>Đăng nhập <a href="https://my.sepay.vn" target="_blank" rel="noreferrer" className="font-medium text-primary underline underline-offset-4">my.sepay.vn</a> và liên kết đúng tài khoản ngân hàng đang nhận tiền ở trên.</li>
        <li>Vào mục Webhooks, thêm webhook mới cho sự kiện có tiền vào, với địa chỉ:
          <span className="mt-2 flex items-center gap-2 rounded-2xl bg-grouped py-1 pr-1 pl-4">
            <span className="min-w-0 flex-1 font-medium wrap-anywhere select-all">{address}</span>
            <Button type="button" variant="outline" size="icon" aria-label={state === "copied" ? "Đã sao chép địa chỉ webhook" : "Sao chép địa chỉ webhook"} onClick={copy}>{state === "copied" ? <Check className="size-5 text-success" /> : <Copy className="size-5" />}</Button>
          </span>
          {state === "failed" && <span role="alert" className="text-sm">Trình duyệt chặn sao chép. Hãy nhấn giữ vào địa chỉ ở trên.</span>}
        </li>
        <li>Không bật lọc theo mã thanh toán, vì Wedora tự tìm mã đơn trong nội dung chuyển khoản. Bật tự động gửi lại nếu có.</li>
        <li>Ở phần bảo mật, chọn <strong className="font-semibold">HMAC-SHA256</strong>, bấm tự sinh khoá rồi chép khoá đó vào đây trước khi đóng, vì SePay chỉ hiện đủ một lần.</li>
      </ol>
      <TextField label="Khoá bí mật của SePay" type="password" autoComplete="new-password" maxLength={520} value={key} onValue={setKey} hint="Chỉ máy chủ Wedora đọc được. Đừng gửi khoá này cho ai." />
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={pending || !key.trim()}>{pending ? "Đang lưu…" : "Lưu khoá"}</Button>
        {replacing && <Button type="button" variant="ghost" disabled={pending} onClick={onCancel}>Đóng</Button>}
      </div>
    </form>
  );
}

function Transfers({ title, items, pending, onReview }: { title: string; items: Transfer[]; pending?: boolean; onReview?: (id: string) => void }) {
  return (
    <div>
      <h3 className="mb-2 pl-1 font-semibold">{title}</h3>
      <GroupedList aria-label={title}>
        {items.map((t) => (
          <li key={t.id}>
            <GroupedRow icon={<IconTile color={onReview ? "gold" : "green"}>{onReview ? <CircleAlert /> : <CircleCheck />}</IconTile>} className="flex-wrap py-3">
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-medium tabular-nums">{formatMoney(t.amount)}<span className="font-normal text-muted-foreground"> lúc {formatDateTime(t.createdAt)}</span></p>
                <p className="text-sm">{explain[t.result](t)}</p>
                <p className="text-sm text-muted-foreground wrap-anywhere">{t.content || "Không có nội dung"}</p>
              </div>
              <div className="flex gap-2">
                {t.order && <Button asChild variant="outline"><Link href={ordersHref({ q: t.order.code, view: "cho-kiem-tra", page: 1 })}>Xem đơn</Link></Button>}
                {onReview && <Button variant="outline" disabled={pending} onClick={() => onReview(t.id)}>Đã xử lý</Button>}
              </div>
            </GroupedRow>
          </li>
        ))}
      </GroupedList>
    </div>
  );
}
