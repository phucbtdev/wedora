"use client";

import { Copy, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SwitchRow } from "@/components/ui/switch";
import { useCopy, useShareData } from "@/features/publish/share-link";
import { changeGuest } from "./actions";
import { inviteText, type InviteInfo } from "./guests";
import type { Guest } from "./schema";
import { useSave } from "@/lib/use-save";

/** Lời mời soạn sẵn kèm link riêng, và công tắc để cặp đôi tự đánh dấu đã gửi. */
export function InviteCard({ weddingId, guest, invite, onReload }: { weddingId: string; guest: Guest; invite: InviteInfo; onReload: () => Promise<void> }) {
  const text = () => inviteText(invite, guest, window.location.origin);
  const { state, copy } = useCopy(text);
  const { canShare, failed, share } = useShareData(() => ({ text: text() }));
  const { pending, error, save } = useSave(onReload);
  return (
    <div className="rounded-3xl bg-background px-5 pt-5 pb-1">
      {invite.visible ? (
        <>
          <p className="rounded-2xl bg-grouped p-4 whitespace-pre-line wrap-anywhere select-text">{text()}</p>
          <div className="mt-3 flex flex-wrap gap-3 *:flex-1">
            {canShare && <Button size="lg" onClick={share}><Send aria-hidden="true" className="size-5" />Gửi lời mời</Button>}
            <Button size="lg" variant={canShare ? "outline" : "default"} onClick={copy}><Copy aria-hidden="true" className="size-5" /><span aria-live="polite">{state === "copied" ? "Đã sao chép" : "Sao chép lời mời"}</span></Button>
          </div>
          {(failed || state === "failed") && <p role="alert" className="mt-3">{failed ? "Chưa mở được bảng chia sẻ." : "Trình duyệt chặn sao chép."} Hãy nhấn giữ lời mời ở trên để sao chép.</p>}
        </>
      ) : (
        <p>Khách chưa mở được thiệp vì thiệp đang ẩn. Hãy mở lại thiệp trước khi gửi lời mời.</p>
      )}
      <div className="mt-2"><SwitchRow checked={guest.sentAt !== ""} disabled={pending} onChange={(e) => { const value = e.target.checked; save(() => changeGuest(weddingId, { type: "sent", id: guest.id, value })); }}>Đã gửi lời mời</SwitchRow></div>
      {error && <p role="alert" className="pb-4 font-medium text-destructive">{error}</p>}
    </div>
  );
}
