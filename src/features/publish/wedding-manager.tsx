"use client";

import { ExternalLink, FilePen, MailOpen, Pencil, Plus, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { ActionRow, GroupedList, rowAction } from "@/components/ui/grouped-list";
import type { LocalDraft } from "@/features/editor/switch-draft";
import { setAccount } from "./account-store";
import type { SignedInAccount } from "./avatar";
import { CopyLinkRow } from "./copy-link-row";
import { DeleteWedding } from "./delete-wedding";
import { ListingSwitch } from "./listing-switch";
import { withoutWedding, withWedding, type PublishedWedding } from "./weddings";

// Bản nháp nằm trong trình duyệt và cần cả phần kiểm tra nội dung, nên chỉ tải khi tài khoản có nhiều thiệp.
const drafts = () => import("@/features/editor/switch-draft");
const FAILED = "Chưa mở được thiệp. Hãy kiểm tra mạng rồi thử lại; bản nháp trên máy vẫn còn.";
const heading = "mb-2 px-4 font-semibold text-muted-foreground";

/** Danh sách thiệp của tài khoản không giới hạn số thiệp. */
export function WeddingManager({ account }: { account: SignedInAccount }) {
  const router = useRouter();
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  // Giữ riêng thiệp đang xem, để tấm trượt không trống trơn lúc đang đóng sau khi xoá.
  const [shown, setShown] = useState<PublishedWedding | null>(null);
  const [deleted, setDeleted] = useState("");
  const [unpublished, setUnpublished] = useState<LocalDraft[]>([]);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  useEffect(() => {
    let active = true;
    // Không đọc được bản nháp trên máy thì chỉ thiếu nhóm này, danh sách thiệp vẫn dùng được.
    drafts().then((d) => d.listNewDrafts()).then((list) => active && setUnpublished(list), () => {});
    return () => { active = false; };
  }, []);

  /** Chuyển bản nháp xong mới sang trình sửa, để không thoáng thấy thiệp cũ. */
  const edit = (task: (d: Awaited<ReturnType<typeof drafts>>) => Promise<string>) =>
    start(async () => {
      setError("");
      const failed = await drafts().then(task).catch(() => FAILED);
      if (failed) return setError(failed);
      router.push("/tao-thiep");
    });
  const alert = error && <p role="alert" className="rounded-3xl bg-background p-5 font-medium text-destructive">{error}</p>;

  return (
    <>
      <Button size="lg" disabled={pending} onClick={() => edit((d) => d.startNewDraft())}><Plus aria-hidden="true" className="size-5" />Tạo thiệp mới</Button>
      {!open && alert}
      {deleted && <p role="status" className="px-4 font-medium">Đã xoá thiệp {deleted}.</p>}

      <section aria-labelledby="thiep-cua-toi">
        <h2 id="thiep-cua-toi" className={heading}>Thiệp của tôi ({account.weddings.length})</h2>
        {account.weddings.length === 0 ? (
          <p className="rounded-3xl bg-background p-5">Bạn chưa xuất bản thiệp nào. Hãy tạo thiệp mới, thiệp đã xuất bản sẽ nằm ở đây.</p>
        ) : (
          <GroupedList>
            {account.weddings.map((w) => (
              <li key={w.weddingId}>
                <button type="button" aria-haspopup="dialog" className={rowAction} onClick={(e) => { trigger.current = e.currentTarget; setError(""); setDeleted(""); setShown(w); setOpen(true); }}>
                  <ActionRow color={w.visible ? "rose" : "gray"} icon={<MailOpen />} chevron>
                    <span className="block wrap-anywhere">{w.couple}</span>
                    <span className="block text-sm font-normal wrap-anywhere text-muted-foreground">{!w.visible && "Đang tạm ẩn, "}/{w.slug}</span>
                  </ActionRow>
                </button>
              </li>
            ))}
          </GroupedList>
        )}
      </section>

      {unpublished.length > 0 && (
        <section aria-labelledby="ban-nhap">
          <h2 id="ban-nhap" className={heading}>Bản nháp trên máy này</h2>
          <GroupedList>
            {unpublished.map((d) => (
              <li key={d.key}><button type="button" disabled={pending} className={rowAction} onClick={() => edit((s) => s.openNewDraft(d.key))}><ActionRow color="gold" icon={<FilePen />} chevron><span className="wrap-anywhere">{d.couple}</span></ActionRow></button></li>
            ))}
          </GroupedList>
        </section>
      )}

      <BottomSheet open={open} onClose={() => setOpen(false)} title={shown?.couple ?? ""} onClosed={() => trigger.current?.focus({ preventScroll: true })}>
        {shown && (
          <>
            {alert}
            <GroupedList>
              <li><button type="button" disabled={pending} className={rowAction} onClick={() => edit((d) => d.openPublishedDraft(shown.weddingId))}><ActionRow color="plum" icon={<Pencil />} chevron>{pending ? "Đang mở…" : "Sửa thiệp"}</ActionRow></button></li>
              <li><Link href={`/khach-moi?thiep=${shown.weddingId}`} className={rowAction}><ActionRow color="blue" icon={<Users />} chevron>Khách mời</ActionRow></Link></li>
              {shown.visible && <li><Link href={`/${shown.slug}`} className={rowAction}><ActionRow color="green" icon={<ExternalLink />} chevron>Xem thiệp</ActionRow></Link></li>}
              {shown.visible && <CopyLinkRow slug={shown.slug} />}
            </GroupedList>
            {shown.visible ? <ListingSwitch published={shown} onChange={(next) => { setShown(next); setAccount(withWedding(account, next)); }} /> : <p className="px-1">Thiệp đang tạm ẩn. Muốn hiện lại, bấm Sửa thiệp rồi Cập nhật thiệp.</p>}
            <DeleteWedding key={shown.weddingId} wedding={shown} onDeleted={() => { setOpen(false); setDeleted(shown.couple); setAccount(withoutWedding(account, shown.weddingId)); }} />
          </>
        )}
      </BottomSheet>
    </>
  );
}
