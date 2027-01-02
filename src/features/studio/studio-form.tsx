"use client";

import { useState, type FormEvent } from "react";
import { TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { applyAsStudio, type StudioResult } from "./actions";

/** Đăng ký studio. Wedora duyệt tay nên chỉ hỏi đủ để nhận ra và liên hệ được. */
export function StudioForm({ pending, error, run }: { pending: boolean; error: string; run: (task: () => Promise<StudioResult>) => Promise<void> }) {
  const [form, setForm] = useState({ name: "", phone: "", area: "", link: "" });
  const edit = (change: Partial<typeof form>) => setForm((f) => ({ ...f, ...change }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void run(() => applyAsStudio(form));
  };
  return (
    <form onSubmit={submit} noValidate aria-label="Đăng ký studio" className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 rounded-3xl bg-background p-5">
        <TextField label="Tên studio hoặc đại lý" maxLength={60} autoComplete="organization" value={form.name} placeholder="Ví dụ: Studio Mây" hint="Cặp đôi thấy tên này khi nhận thiệp." onValue={(name) => edit({ name })} />
        <TextField label="Số điện thoại" type="tel" maxLength={20} autoComplete="tel" value={form.phone} placeholder="Ví dụ: 0900 000 000" hint="Chỉ Wedora thấy, để liên hệ khi duyệt." onValue={(phone) => edit({ phone })} />
        <TextField label="Tỉnh, thành phố" maxLength={60} autoComplete="address-level1" value={form.area} placeholder="Ví dụ: Cần Thơ" onValue={(area) => edit({ area })} />
        <TextField label="Trang web hoặc fanpage (không bắt buộc)" type="url" maxLength={200} value={form.link} placeholder="Ví dụ: facebook.com/studiomay" onValue={(link) => edit({ link })} />
      </div>
      {error && <p role="alert" className="rounded-3xl bg-background p-5 font-medium text-destructive">{error}</p>}
      <Button size="lg" disabled={pending}>{pending ? "Đang gửi…" : "Gửi đăng ký"}</Button>
    </form>
  );
}
