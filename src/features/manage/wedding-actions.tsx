"use client";

import { ExternalLink, Pencil, Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LinkLoader } from "@/components/logo-loader";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { ActionRow, GroupedList, rowAction } from "@/components/ui/grouped-list";
import { CopyLinkRow } from "@/features/publish/copy-link-row";
import { DeleteWedding } from "@/features/publish/delete-wedding";
import { ListingSwitch, VisibilitySwitch } from "@/features/publish/listing-switch";
import { LockedNotice } from "@/features/publish/locked-notice";
import { ClaimShare } from "@/features/studio/claim-share";
import type { PublishedWedding } from "@/features/publish/weddings";

type Props = {
  wedding: PublishedWedding | null;
  /** Tài khoản chỉ còn một thiệp */
  last: boolean;
  open: boolean;
  pending: boolean;
  alert: ReactNode;
  onClose: () => void;
  onClosed: () => void;
  onEdit: (w: PublishedWedding) => void;
  onChange: (w: PublishedWedding) => void;
  onDeleted: (w: PublishedWedding) => void;
};

/** Mọi việc làm được với một thiệp. */
export function WeddingActions({ wedding, last, open, pending, alert, onClose, onClosed, onEdit, onChange, onDeleted }: Props) {
  return (
    <BottomSheet open={open} onClose={onClose} title={wedding?.couple ?? ""} onClosed={onClosed}>
      {wedding && (
        <>
          {alert}
          <GroupedList>
            <li><button type="button" disabled={pending} className={rowAction} onClick={() => onEdit(wedding)}><ActionRow color="plum" icon={<Pencil />} chevron>{pending ? "Đang mở…" : "Sửa thiệp"}</ActionRow></button></li>
            <li><Link href={`/khach-moi?thiep=${wedding.weddingId}`} className={rowAction}><ActionRow color="blue" icon={<Users />} chevron>Khách mời ({wedding.responses} câu trả lời)</ActionRow></Link></li>
            {wedding.visible && <li><Link href={`/${wedding.slug}`} className={rowAction}><ActionRow color="green" icon={<ExternalLink />} chevron>Xem thiệp</ActionRow><LinkLoader /></Link></li>}
            {wedding.visible && <CopyLinkRow slug={wedding.slug} />}
          </GroupedList>
          {wedding.locked ? <LockedNotice reason={wedding.locked} /> : <VisibilitySwitch published={wedding} onChange={onChange} />}
          {wedding.visible && <ListingSwitch published={wedding} onChange={onChange} />}
          {wedding.studio && <ClaimShare key={`giao-${wedding.weddingId}`} weddingId={wedding.weddingId} />}
          <DeleteWedding key={wedding.weddingId} last={last} wedding={wedding} onDeleted={() => onDeleted(wedding)} />
        </>
      )}
    </BottomSheet>
  );
}
