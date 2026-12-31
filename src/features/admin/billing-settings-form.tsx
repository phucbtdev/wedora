"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SwitchRow } from "@/components/ui/switch";
import { banks } from "@/features/billing/banks";
import { formatMoney, plans } from "@/lib/plans";
import { saveBillingSettings } from "./order-actions";
import type { BillingSettingsView } from "./orders-repository";

const digits = (s: string) => Number(s.replace(/\D/g, ""));
const block = "flex flex-col gap-4 rounded-3xl bg-background p-5";

/** Giá, trạng thái bán và tài khoản nhận tiền. Lưu chung một lần, để khách không thấy giá mới với tài khoản cũ. */
export function BillingSettingsForm({ initial }: { initial: BillingSettingsView }) {
  const bankId = useId();
  const [saved, setSaved] = useState(initial);
  const [offers, setOffers] = useState(initial.offers.map((o) => ({ ...o, price: String(o.price) })));
  const [account, setAccount] = useState(initial.account ?? { bin: "", account: "", holder: "" });
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const edit = (change: Partial<typeof account>) => { setMessage(null); setAccount((a) => ({ ...a, ...change })); };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    start(async () => {
      setMessage(null);
      const empty = !account.bin && !account.account.trim() && !account.holder.trim();
      try {
        const result = await saveBillingSettings({ offers: offers.map((o) => ({ ...o, price: digits(o.price) })), account: empty ? null : account });
        if (!result.ok) return setMessage({ ok: false, text: result.message });
        setSaved(result.settings);
        setOffers(result.settings.offers.map((o) => ({ ...o, price: String(o.price) })));
        if (result.settings.account) setAccount(result.settings.account);
        setMessage({ ok: true, text: "Đã lưu. Trang chủ và trang đăng ký dùng giá mới; đơn đã tạo giữ giá cũ." });
      } catch {
        setMessage({ ok: false, text: "Chưa lưu được. Hãy kiểm tra mạng rồi thử lại." });
      }
    });
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      {offers.map((o) => (
        <fieldset key={o.id} className={block}>
          <legend className="sr-only">Gói {plans[o.id].name}</legend>
          <TextField label={`Giá gói ${plans[o.id].name}`} inputMode="numeric" maxLength={12} value={o.price} hint={digits(o.price) > 0 ? `Khách thấy: ${formatMoney(digits(o.price))}` : "Ví dụ: 179000"} onValue={(price) => { setMessage(null); setOffers((all) => all.map((x) => (x.id === o.id ? { ...x, price } : x))); }} />
          <SwitchRow checked={o.open} onChange={(e) => { const open = e.target.checked; setMessage(null); setOffers((all) => all.map((x) => (x.id === o.id ? { ...x, open } : x))); }}>Nhận đăng ký gói {plans[o.id].name}</SwitchRow>
        </fieldset>
      ))}
      <fieldset className={block}>
        <legend className="sr-only">Tài khoản nhận tiền</legend>
        <p className="font-semibold">Tài khoản nhận tiền</p>
        <p className="text-sm text-muted-foreground">Dùng để tạo mã QR cho khách. Để trống cả ba ô thì khách được mời nhắn Zalo để nhận thông tin chuyển khoản.</p>
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor={bankId}>Ngân hàng</Label>
          <select id={bankId} value={account.bin} onChange={(e) => edit({ bin: e.target.value })} className="h-12 w-full min-w-0 rounded-2xl border border-input bg-background px-4 text-base">
            <option value="">Chọn ngân hàng</option>
            {Object.entries(banks).sort((a, b) => a[1].localeCompare(b[1])).map(([bin, name]) => <option key={bin} value={bin}>{name}</option>)}
          </select>
        </div>
        <TextField label="Số tài khoản" inputMode="numeric" maxLength={30} value={account.account} onValue={(v) => edit({ account: v })} />
        <TextField label="Tên chủ tài khoản" maxLength={60} value={account.holder} onValue={(holder) => edit({ holder })} hint="Tự đổi thành chữ in hoa không dấu như trên thẻ." />
        {saved.test && (
          <div className="rounded-2xl bg-grouped p-4 text-center">
            <p className="font-medium">Quét thử trước khi nhận khách</p>
            <p className="mt-1 text-sm text-muted-foreground">Mã thử 1.000đ cho tài khoản đã lưu. Quét bằng ứng dụng ngân hàng và xem có hiện đúng tên bạn không.</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh PNG do máy chủ vẽ sẵn */}
            <img src={saved.test} alt="Mã QR thử vào tài khoản nhận tiền" width={200} height={200} className="mx-auto mt-3 rounded-xl" />
          </div>
        )}
      </fieldset>
      {message && <p role={message.ok ? "status" : "alert"} className={`rounded-3xl bg-background p-5 font-medium ${message.ok ? "text-success" : "text-destructive"}`}>{message.text}</p>}
      <Button size="lg" disabled={pending}>{pending ? "Đang lưu…" : "Lưu giá và tài khoản"}</Button>
    </form>
  );
}
