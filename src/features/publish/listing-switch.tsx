"use client";

import Link from "next/link";
import { useState, useTransition, type ReactNode } from "react";
import { SwitchRow } from "@/components/ui/switch";
import { changeListing, changeVisibility } from "./actions";
import type { PublishedWedding } from "./weddings";

type Props = { published: PublishedWedding; onChange: (p: PublishedWedding) => void };

/** Công tắc ghi thẳng lên máy chủ: đổi ngay khi bấm, và trở lại như cũ kèm lời báo nếu chưa ghi được. */
export function ServerSwitch({ label, checked, change, onChanged, children }: { label: string; checked: boolean; change: (next: boolean) => ReturnType<typeof changeListing>; onChanged: (next: boolean) => void; children: ReactNode }) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const toggle = () =>
    start(async () => {
      setError("");
      try {
        const result = await change(!checked);
        if (result.ok) onChanged(!checked);
        else setError(result.message);
      } catch {
        setError("Chưa đổi được. Hãy kiểm tra mạng rồi thử lại.");
      }
    });
  return (
    <div className="rounded-3xl bg-background px-5 pt-2 pb-5">
      <SwitchRow checked={pending ? !checked : checked} disabled={pending} onChange={toggle}>{label}</SwitchRow>
      {children}
      {error && <p role="alert" className="mt-2 font-medium text-destructive">{error}</p>}
    </div>
  );
}

/** Cặp đôi tự quyết định có đưa thiệp lên trang Các cặp đôi hay không. Phải nói rõ người lạ sẽ thấy gì trước khi bật. */
export function ListingSwitch({ published, onChange }: Props) {
  const { weddingId, listed } = published;
  return (
    <ServerSwitch label="Hiện trên trang Các cặp đôi" checked={listed} change={(next) => changeListing(weddingId, next)} onChanged={(next) => onChange({ ...published, listed: next })}>
      <p className="text-sm text-muted-foreground">
        {listed ? "Đang bật. " : ""}Khi bật, <strong className="font-semibold text-foreground">ai vào Wedora cũng mở được thiệp của bạn</strong>, thấy địa chỉ, tên cha mẹ, số tài khoản và mã QR mừng cưới nếu có, và gửi được câu trả lời. Tắt lúc nào cũng được.
      </p>
      {listed && <Link href="/cap-doi" className="mt-1 inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">Xem trang Các cặp đôi</Link>}
    </ServerSwitch>
  );
}

export function VisibilitySwitch({ published, onChange }: Props) {
  const { weddingId, visible } = published;
  return (
    <ServerSwitch label="Khách xem được thiệp" checked={visible} change={(next) => changeVisibility(weddingId, next)} onChanged={(next) => onChange({ ...published, visible: next })}>
      <p className="text-sm text-muted-foreground">{visible ? "Tắt để tạm ẩn thiệp. Nội dung và câu trả lời của khách vẫn còn." : "Thiệp đang tạm ẩn. Khách mở link chỉ thấy lời báo."}</p>
    </ServerSwitch>
  );
}
