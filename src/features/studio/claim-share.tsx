"use client";

import { Gift, Send } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { useCopy, useShareData } from "@/features/publish/share-link";
import { cancelClaim, shareClaim } from "./actions";
import { CLAIM_DAYS, claimHref } from "./schema";

/** Studio giao thiệp cho cặp đôi bằng một link dùng một lần. */
export function ClaimShare({ weddingId }: { weddingId: string }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const address = () => `${window.location.origin}${claimHref(code)}`;
  const { state, copy } = useCopy(address);
  const { canShare, failed, share } = useShareData(() => ({ url: address() }));

  const run = (task: () => Promise<void>) =>
    start(async () => {
      setError("");
      try {
        await task();
      } catch {
        setError("Chưa làm được. Hãy kiểm tra mạng rồi thử lại.");
      }
    });
  const open = () => run(async () => {
    const result = await shareClaim(weddingId);
    if (result.ok) setCode(result.code);
    else setError(result.message);
  });
  const cancel = () => run(async () => {
    const result = await cancelClaim(weddingId);
    if (result.ok) setCode("");
    else setError(result.message);
  });

  return (
    <section aria-label="Giao thiệp cho cặp đôi" className="flex flex-col gap-3 rounded-3xl bg-background p-5">
      <div>
        <p className="font-semibold">Giao thiệp cho cặp đôi</p>
        <p className="mt-1 text-sm text-muted-foreground">Cặp đôi mở link, đăng nhập Google là nhận cả thiệp, ảnh và danh sách khách. Từ đó <strong className="font-semibold text-foreground">chỉ họ sửa được thiệp</strong>; link gửi khách mời không đổi.</p>
      </div>
      {code ? (
        <>
          <p className="rounded-2xl bg-grouped p-4 font-semibold break-all select-all">{address()}</p>
          <div className="flex flex-wrap gap-3">
            {canShare && <Button onClick={share}><Send aria-hidden="true" className="size-5" />Gửi link</Button>}
            <Button variant={canShare ? "outline" : "default"} onClick={copy}><span aria-live="polite">{state === "copied" ? "Đã sao chép" : "Sao chép link nhận thiệp"}</span></Button>
            <Button variant="ghost" disabled={pending} onClick={cancel}>Huỷ link này</Button>
          </div>
          <p className="text-sm text-muted-foreground">Chỉ gửi cho cặp đôi, vì người mở link đầu tiên sẽ nhận thiệp. Link dùng một lần, hết hạn sau {CLAIM_DAYS} ngày.</p>
          {(failed || state === "failed") && <p role="alert" className="text-sm">Trình duyệt chặn gửi hoặc sao chép. Hãy nhấn giữ vào link ở trên để sao chép.</p>}
        </>
      ) : <Button variant="outline" size="lg" disabled={pending} onClick={open}><Gift aria-hidden="true" className="size-5" />{pending ? "Đang tạo link…" : "Lấy link nhận thiệp"}</Button>}
      {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
    </section>
  );
}
