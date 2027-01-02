"use client";

import { useState, useTransition, type FormEvent } from "react";
import { TextAreaField, TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { SwitchRow } from "@/components/ui/switch";
import { formatMoney, planCeiling, type Plan, type Plans } from "@/lib/plans";
import { savePlan } from "./order-actions";

const digits = (s: string) => Number(s.replace(/\D/g, ""));
const block = "flex flex-col gap-4 rounded-3xl bg-background p-5";

/** Sửa một gói. Dòng quyền lợi về ảnh, khách và thời gian lưu tự tính từ con số, nên lời giới thiệu luôn đúng với giới hạn thật. */
export function PlanForm({ plan, onSaved }: { plan: Plan; onSaved: (plans: Plans) => void }) {
  const [form, setForm] = useState({ name: plan.name, note: plan.note, price: String(plan.price), open: plan.open, weddings: String(plan.weddings), photos: String(plan.photos), guests: String(plan.guests), months: String(plan.months), perks: plan.perks.join("\n") });
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const edit = (change: Partial<typeof form>) => { setError(""); setForm((f) => ({ ...f, ...change })); };
  const paid = plan.id !== "free";
  const lower = digits(form.weddings) < plan.weddings || digits(form.photos) < plan.photos || digits(form.guests) < plan.guests;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    start(async () => {
      setError("");
      try {
        const result = await savePlan({ ...form, id: plan.id, price: digits(form.price), weddings: digits(form.weddings), photos: digits(form.photos), guests: digits(form.guests), months: digits(form.months), perks: form.perks.split("\n") });
        if (result.ok) onSaved(result.plans);
        else setError(result.message);
      } catch {
        setError("Chưa lưu được. Hãy kiểm tra mạng rồi thử lại.");
      }
    });
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className={block}>
        <TextField label="Tên gói" maxLength={20} value={form.name} onValue={(name) => edit({ name })} />
        {paid && <TextField label="Giá" inputMode="numeric" maxLength={12} value={form.price} hint={digits(form.price) > 0 ? `Khách thấy: ${formatMoney(digits(form.price))}. Đơn đã tạo giữ giá cũ.` : "Ví dụ: 179000"} onValue={(price) => edit({ price })} />}
        <TextField label="Câu giới thiệu (không bắt buộc)" maxLength={100} value={form.note} placeholder="Ví dụ: Hợp với đám cưới có nhiều ảnh" onValue={(note) => edit({ note })} />
        {paid && <SwitchRow checked={form.open} onChange={(e) => edit({ open: e.target.checked })}>Đang nhận đăng ký</SwitchRow>}
      </div>
      <fieldset className={block}>
        <legend className="sr-only">Giới hạn</legend>
        <TextField label="Số thiệp" inputMode="numeric" maxLength={5} value={form.weddings} hint="Mỗi tài khoản ở gói này tạo được bấy nhiêu thiệp. Ảnh và khách tính riêng cho từng thiệp." onValue={(weddings) => edit({ weddings })} />
        <div className="grid grid-cols-3 items-end gap-3">
          <TextField label="Số ảnh" inputMode="numeric" maxLength={5} value={form.photos} onValue={(photos) => edit({ photos })} />
          <TextField label="Số khách" inputMode="numeric" maxLength={5} value={form.guests} onValue={(guests) => edit({ guests })} />
          <TextField label="Tháng lưu" inputMode="numeric" maxLength={5} value={form.months} onValue={(months) => edit({ months })} />
        </div>
        <p className="text-sm text-muted-foreground">Nhiều nhất {planCeiling.weddings} thiệp, {planCeiling.photos} ảnh, {planCeiling.guests.toLocaleString("vi-VN")} khách, {planCeiling.months} tháng. Website chưa tự tắt thiệp khi hết tháng lưu.</p>
        {lower && <p className="text-sm font-medium text-warning">Mức mới thấp hơn, áp dụng cả với thiệp đã {paid ? "mua gói này" : "tạo"}. Thiệp, ảnh và khách đã có vẫn giữ, chỉ không thêm được nữa.</p>}
      </fieldset>
      <div className={block}>
        <TextAreaField label="Quyền lợi ghi thêm" rows={5} maxLength={500} value={form.perks} onValue={(perks) => edit({ perks })} hint="Mỗi dòng một quyền lợi. Mẫu, ảnh, khách và thời gian lưu đã tự có. Chỉ ghi thứ bạn thật sự làm cho khách." />
      </div>
      {error && <p role="alert" className="rounded-3xl bg-background p-5 font-medium text-destructive">{error}</p>}
      <Button size="lg" disabled={pending}>{pending ? "Đang lưu…" : "Lưu gói"}</Button>
    </form>
  );
}
