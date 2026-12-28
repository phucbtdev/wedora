"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAccount } from "./account-store";

export function useCopyLink(slug: string) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/${slug}`);
    } catch {
      // Trình duyệt trong Zalo, Messenger có thể chặn sao chép: người dùng tự nhấn giữ vào link.
      return setState("failed");
    }
    setState("copied");
    // Trở lại nhãn cũ để lần sao chép sau vẫn thấy có phản hồi.
    timer.current = setTimeout(() => setState("idle"), 3000);
  }
  return { state, copy };
}

export function ShareLink({ slug }: { slug: string }) {
  const { state, copy } = useCopyLink(slug);
  return (
    <div className="rounded-xl bg-muted p-4">
      <p className="text-sm text-muted-foreground">Link gửi cho khách</p>
      <p className="font-semibold break-all select-all">{window.location.origin}/{slug}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button variant="outline" onClick={copy}><span aria-live="polite">{state === "copied" ? "Đã sao chép" : "Sao chép link"}</span></Button>
        <Button asChild variant="outline"><a href={`/${slug}`} target="_blank" rel="noreferrer">Xem thiệp</a></Button>
      </div>
      {state === "failed" && <p role="alert" className="mt-2 text-sm">Trình duyệt chặn sao chép. Hãy nhấn giữ vào link ở trên để sao chép.</p>}
    </div>
  );
}

/** Link thiệp của người đang đăng nhập. Chưa xuất bản hoặc đang tạm ẩn thì không hiện, vì khách chưa xem được. */
export function MyShareLink() {
  const account = useAccount();
  if (typeof account !== "object" || account.state !== "signed-in" || !account.published?.visible) return null;
  return <div className="mt-4"><ShareLink key={account.published.slug} slug={account.published.slug} /></div>;
}
