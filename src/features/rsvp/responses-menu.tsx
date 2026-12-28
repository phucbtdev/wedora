"use client";

import { ChevronRight, Copy, Ellipsis, ExternalLink, FileSpreadsheet, Pencil, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { GroupedList, GroupedRow, IconTile, rowAction } from "@/components/ui/grouped-list";
import { useAccount } from "@/features/publish/account-store";
import { useCopyLink } from "@/features/publish/share-link";

/** Các việc ít dùng, gom sau nút ba chấm. `onDownload` để trống khi chưa có gì để tải. */
export function ResponsesMenu({ onReload, onDownload }: { onReload: () => void; onDownload?: () => void }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const account = useAccount();
  const published = typeof account === "object" && account.state === "signed-in" ? account.published : null;
  const closeThen = (action: () => void) => () => {
    setOpen(false);
    action();
  };
  return (
    <>
      <button ref={trigger} type="button" aria-label="Việc khác" aria-haspopup="dialog" onClick={() => setOpen(true)} className="grid size-11 shrink-0 place-items-center rounded-full bg-background hover:bg-muted"><Ellipsis aria-hidden="true" className="size-6" /></button>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Việc khác" onClosed={() => trigger.current?.focus({ preventScroll: true })}>
        <GroupedList>
          <li><button type="button" className={rowAction} onClick={closeThen(onReload)}><Item color="blue" icon={<RefreshCw />}>Tải câu trả lời mới</Item></button></li>
          {onDownload && <li><button type="button" className={rowAction} onClick={closeThen(onDownload)}><Item color="green" icon={<FileSpreadsheet />}>Tải file cho Excel</Item></button></li>}
        </GroupedList>
        <GroupedList>
          {published?.visible && <CopyRow slug={published.slug} />}
          {published?.visible && <li><a href={`/${published.slug}`} target="_blank" rel="noreferrer" className={rowAction}><Item color="rose" icon={<ExternalLink />} chevron>Xem thiệp</Item></a></li>}
          <li><Link href="/tao-thiep" className={rowAction}><Item color="plum" icon={<Pencil />} chevron>Sửa thiệp</Item></Link></li>
        </GroupedList>
      </BottomSheet>
    </>
  );
}

const Item = ({ color, icon, chevron = false, children }: { color: ComponentProps<typeof IconTile>["color"]; icon: ReactNode; chevron?: boolean; children: ReactNode }) => (
  <GroupedRow icon={<IconTile color={color}>{icon}</IconTile>}>
    <span className="flex-1">{children}</span>
    {chevron && <ChevronRight aria-hidden="true" className="size-5 text-input" />}
  </GroupedRow>
);

function CopyRow({ slug }: { slug: string }) {
  const { state, copy } = useCopyLink(slug);
  return (
    <li>
      <button type="button" className={rowAction} onClick={copy}><Item color="gold" icon={<Copy />}><span aria-live="polite">{state === "copied" ? "Đã sao chép link" : "Sao chép link thiệp"}</span></Item></button>
      {state === "failed" && <p role="alert" className="px-4 pb-3">Trình duyệt chặn sao chép. Hãy nhấn giữ link này: <span className="font-semibold break-all select-all">{window.location.origin}/{slug}</span></p>}
    </li>
  );
}
