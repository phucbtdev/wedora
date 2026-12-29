"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { SwitchRow } from "@/components/ui/switch";
import { changeListing, type Account } from "./actions";

type Published = NonNullable<Extract<Account, { state: "signed-in" }>["published"]>;

/** Cặp đôi tự quyết định có đưa thiệp lên trang Các cặp đôi hay không. Phải nói rõ người lạ sẽ thấy gì trước khi bật. */
export function ListingSwitch({ published, onChange }: { published: Published; onChange: (p: Published) => void }) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const { listed } = published;

  const toggle = () =>
    start(async () => {
      setError("");
      try {
        const result = await changeListing(!listed);
        if (result.ok) onChange({ ...published, listed: !listed });
        else setError(result.message);
      } catch {
        setError("Chưa đổi được. Hãy kiểm tra mạng rồi thử lại.");
      }
    });

  return (
    <div className="rounded-3xl bg-background px-5 pt-2 pb-5">
      <SwitchRow checked={pending ? !listed : listed} disabled={pending} onChange={toggle}>Hiện trên trang Các cặp đôi</SwitchRow>
      <p className="text-sm text-muted-foreground">
        {listed ? "Đang bật. " : ""}Khi bật, <strong className="font-semibold text-foreground">ai vào Wedora cũng mở được thiệp của bạn</strong>, thấy địa chỉ, tên cha mẹ, số tài khoản mừng cưới nếu có, và gửi được câu trả lời. Tắt lúc nào cũng được.
      </p>
      {listed && <Link href="/cap-doi" className="mt-1 inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">Xem trang Các cặp đôi</Link>}
      {error && <p role="alert" className="mt-2 font-medium text-destructive">{error}</p>}
    </div>
  );
}
