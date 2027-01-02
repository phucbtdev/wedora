"use client";

import { Send } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAccount } from "./account-store";
import { managesMany, usageOf, weddingOfDraft } from "./weddings";

/** Địa chỉ đầy đủ chỉ biết khi chạy ở trình duyệt, nên nhận hàm chứ không nhận chữ. */
export function useCopy(text: () => string) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text());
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

export const useCopyLink = (slug: string) => useCopy(() => `${window.location.origin}/${slug}`);

export function useShareData(data: () => ShareData) {
  const [failed, setFailed] = useState(false);
  // Trình duyệt không có bảng chia sẻ thì không hiện nút, người dùng vẫn sao chép được.
  const canShare = typeof navigator.share === "function";

  async function share() {
    setFailed(false);
    try {
      await navigator.share(data());
    } catch (e) {
      // AbortError là người dùng tự đóng bảng chia sẻ.
      if (!(e instanceof DOMException && e.name === "AbortError")) setFailed(true);
    }
  }
  return { canShare, failed, share };
}

/** Chỉ gửi link, không kèm chữ, để Zalo và Messenger hiện ảnh thiệp. */
export const useShare = (slug: string) => useShareData(() => ({ url: `${window.location.origin}/${slug}` }));

/** `primary`: gửi link là việc chính của màn hình. Mặc định thì không, vì trình sửa đã có nút chính. */
export function ShareLink({ slug, primary = false }: { slug: string; primary?: boolean }) {
  const { state, copy } = useCopyLink(slug);
  const { canShare, failed: shareFailed, share } = useShare(slug);
  return (
    <div className="rounded-3xl bg-background p-4">
      <p className="text-sm text-muted-foreground">Link gửi cho khách</p>
      <p className="font-semibold break-all select-all">{window.location.origin}/{slug}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        {canShare && <Button variant={primary ? "default" : "outline"} onClick={share}><Send aria-hidden="true" className="size-5" />Gửi link</Button>}
        <Button variant={primary && !canShare ? "default" : "outline"} onClick={copy}><span aria-live="polite">{state === "copied" ? "Đã sao chép" : "Sao chép link"}</span></Button>
        <Button asChild variant="outline"><a href={`/${slug}`} target="_blank" rel="noreferrer">Xem thiệp</a></Button>
      </div>
      {shareFailed && <p role="alert" className="mt-2 text-sm">Chưa mở được bảng chia sẻ. Hãy bấm Sao chép link rồi dán vào Zalo hoặc Messenger.</p>}
      {state === "failed" && <p role="alert" className="mt-2 text-sm">Trình duyệt chặn sao chép. Hãy nhấn giữ vào link ở trên để sao chép.</p>}
    </div>
  );
}

/** Link của thiệp đang sửa. Chưa xuất bản hoặc đang tạm ẩn thì không hiện, vì khách chưa xem được. */
export function MyShareLink({ weddingId }: { weddingId: string | undefined }) {
  const account = useAccount();
  if (typeof account !== "object" || account.state !== "signed-in") return null;
  const wedding = weddingOfDraft(account, weddingId);
  return (
    <>
      {(managesMany(account) || (usageOf(account) && account.weddings.length > 0)) && (
        <p className="mt-1 flex flex-wrap items-center gap-x-3 pl-1">
          {wedding ? "Đang sửa một thiệp đã xuất bản." : "Đang soạn một thiệp mới."}
          <Link href="/quan-ly-thiep" className="flex min-h-11 items-center font-medium text-primary underline underline-offset-4">Quản lý thiệp</Link>
        </p>
      )}
      {wedding?.visible && <div className="mt-4"><ShareLink key={wedding.slug} slug={wedding.slug} /></div>}
    </>
  );
}
