"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { TextField } from "@/components/fields";
import { LogoLoader } from "@/components/logo-loader";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { banks } from "@/features/billing/banks";
import { AdminData } from "./admin-data";
import { getPaymentAccount, savePaymentAccount } from "./order-actions";
import type { PaymentAccountView } from "./orders-repository";

const empty = { bin: "", account: "", holder: "" };

export const PaymentAccountPanel = () => (
  <AdminData load={getPaymentAccount} input={undefined} loading={<><LogoLoader /><Skeleton className="h-96 max-w-xl rounded-3xl" /></>}>{(view) => <PaymentAccountForm initial={view} />}</AdminData>
);

function PaymentAccountForm({ initial }: { initial: PaymentAccountView }) {
  const bankId = useId();
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState(initial.account ?? empty);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const edit = (change: Partial<typeof form>) => { setMessage(null); setForm((a) => ({ ...a, ...change })); };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    start(async () => {
      setMessage(null);
      const blank = !form.bin && !form.account.trim() && !form.holder.trim();
      try {
        const result = await savePaymentAccount(blank ? null : form);
        if (!result.ok) return setMessage({ ok: false, text: result.message });
        setSaved(result.view);
        setForm(result.view.account ?? empty);
        setMessage({ ok: true, text: blank ? "Đã lưu. Khách sẽ được mời nhắn Zalo để nhận thông tin chuyển khoản." : "Đã lưu. Hãy quét thử mã QR để chắc chắn đúng tài khoản." });
      } catch {
        setMessage({ ok: false, text: "Chưa lưu được. Hãy kiểm tra mạng rồi thử lại." });
      }
    });
  };

  return (
    <div className="grid max-w-4xl items-start gap-4 lg:grid-cols-[3fr_2fr]">
      <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-3xl bg-background p-5">
        <p className="text-muted-foreground">Khách mua gói chuyển tiền vào tài khoản này bằng mã QR. Để trống cả ba ô thì khách được mời nhắn Zalo cho bạn.</p>
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor={bankId}>Ngân hàng</Label>
          <select id={bankId} value={form.bin} onChange={(e) => edit({ bin: e.target.value })} className="h-12 w-full min-w-0 rounded-2xl border border-input bg-background px-4 text-base">
            <option value="">Chọn ngân hàng</option>
            {Object.entries(banks).sort((a, b) => a[1].localeCompare(b[1])).map(([bin, name]) => <option key={bin} value={bin}>{name}</option>)}
          </select>
        </div>
        <TextField label="Số tài khoản" inputMode="numeric" maxLength={30} value={form.account} onValue={(account) => edit({ account })} />
        <TextField label="Tên chủ tài khoản" maxLength={60} value={form.holder} onValue={(holder) => edit({ holder })} hint="Tự đổi thành chữ in hoa không dấu như trên thẻ." />
        {message && <p role={message.ok ? "status" : "alert"} className={`font-medium ${message.ok ? "text-success" : "text-destructive"}`}>{message.text}</p>}
        <Button size="lg" disabled={pending}>{pending ? "Đang lưu…" : "Lưu tài khoản"}</Button>
      </form>
      {saved.test && (
        <div className="rounded-3xl bg-background p-5 text-center">
          <p className="font-semibold">Quét thử</p>
          <p className="mt-1 text-sm text-muted-foreground">Mã thử 1.000đ. Quét bằng ứng dụng ngân hàng và xem có hiện đúng tên bạn không.</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh PNG do máy chủ vẽ sẵn */}
          <img src={saved.test} alt="Mã QR thử vào tài khoản nhận tiền" width={200} height={200} className="mx-auto mt-3" />
        </div>
      )}
    </div>
  );
}
