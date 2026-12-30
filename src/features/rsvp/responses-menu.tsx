"use client";

import { Bell, Ellipsis, ExternalLink, FileSpreadsheet, Pencil, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { ActionRow, GroupedList, rowAction } from "@/components/ui/grouped-list";
import { useAccount } from "@/features/publish/account-store";
import { CopyLinkRow } from "@/features/publish/copy-link-row";
import { managesMany } from "@/features/publish/weddings";

/** Các việc ít dùng, gom sau nút ba chấm. `onDownload` để trống khi chưa có gì để tải. */
export function ResponsesMenu({ weddingId, onReload, onDownload }: { weddingId: string; onReload: () => void; onDownload?: () => void }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const account = useAccount();
  const published = typeof account === "object" && account.state === "signed-in" ? account.weddings.find((w) => w.weddingId === weddingId) : undefined;
  const closeThen = (action: () => void) => () => {
    setOpen(false);
    action();
  };
  return (
    <>
      <button ref={trigger} type="button" aria-label="Việc khác" aria-haspopup="dialog" onClick={() => setOpen(true)} className="grid size-11 shrink-0 place-items-center rounded-full glass-control hover:brightness-95"><Ellipsis aria-hidden="true" className="size-6" /></button>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Việc khác" onClosed={() => trigger.current?.focus({ preventScroll: true })}>
        <GroupedList>
          <li><button type="button" className={rowAction} onClick={closeThen(onReload)}><ActionRow color="blue" icon={<RefreshCw />}>Tải câu trả lời mới</ActionRow></button></li>
          <li><Link href="/dang-nhap#thong-bao" className={rowAction}><ActionRow color="gold" icon={<Bell />} chevron>Báo tin mới trên máy này</ActionRow></Link></li>
          {onDownload && <li><button type="button" className={rowAction} onClick={closeThen(onDownload)}><ActionRow color="green" icon={<FileSpreadsheet />}>Tải file cho Excel</ActionRow></button></li>}
        </GroupedList>
        <GroupedList>
          {published?.visible && <CopyLinkRow slug={published.slug} />}
          {published?.visible && <li><a href={`/${published.slug}`} target="_blank" rel="noreferrer" className={rowAction}><ActionRow color="rose" icon={<ExternalLink />} chevron>Xem thiệp</ActionRow></a></li>}
          <li><Link href={typeof account === "object" && account.state === "signed-in" && managesMany(account) ? "/quan-ly-thiep" : "/tao-thiep"} className={rowAction}><ActionRow color="plum" icon={<Pencil />} chevron>Sửa thiệp</ActionRow></Link></li>
        </GroupedList>
      </BottomSheet>
    </>
  );
}
