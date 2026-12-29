"use client";

import { CalendarHeart, Clock, ExternalLink, Heart, Images, LayoutTemplate, Link2, Lock, Mail, Rocket, UserCheck } from "lucide-react";
import { useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { ActionRow, DetailRow, GroupedList, rowAction } from "@/components/ui/grouped-list";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/dates";
import { reasonLabel } from "@/lib/report-reasons";
import { getWedding } from "./actions";
import { AdminData } from "./admin-data";
import type { WeddingDetail, WeddingItem } from "./repository";
import { ModerationActions, ReportList } from "./wedding-moderation";
import { adminDate, coupleName, StatusBadge } from "./wedding-list";

type Props = { wedding: WeddingItem | null; open: boolean; onClose: () => void; /** Trả con trỏ về nút vừa bấm */ onClosed: () => void; onChanged: (w: WeddingItem) => void };

export function WeddingSheet({ wedding, open, onClose, onClosed, onChanged }: Props) {
  if (!wedding) return null;
  return (
    <BottomSheet open={open} onClose={onClose} onClosed={onClosed} title={coupleName(wedding)}>
      <AdminData key={wedding.id} load={getWedding} input={wedding.id} loading={<Skeleton className="h-96 rounded-3xl" />}>{(w) => <Detail initial={w} onChanged={onChanged} />}</AdminData>
    </BottomSheet>
  );
}

const when = (iso: string | null) => (iso ? formatDateTime(iso) : "Chưa có");

function Detail({ initial, onChanged }: { initial: WeddingDetail; onChanged: Props["onChanged"] }) {
  const [w, setW] = useState(initial);
  return (
    <>
      {w.openReports.length > 0 && <ReportList reports={w.openReports} />}
      <GroupedList>
        <DetailRow color="green" icon={<Rocket />} label="Trạng thái"><StatusBadge status={w.status} /></DetailRow>
        {w.lockedReason && <DetailRow color="red" icon={<Lock />} label="Lý do khoá">{reasonLabel(w.lockedReason)}</DetailRow>}
        <DetailRow color="blue" icon={<Mail />} label="Email">{w.email}</DetailRow>
        <DetailRow color="gold" icon={<Link2 />} label="Đường link">{w.slugs.length > 0 ? w.slugs.map((s) => <span key={s} className="block">/{s}{w.slugs.length > 1 && s === w.slug && " (đang dùng)"}</span>) : "Chưa có"}</DetailRow>
        <DetailRow color="rose" icon={<LayoutTemplate />} label="Mẫu thiệp">{w.template || "Chưa chọn"}</DetailRow>
      </GroupedList>
      <GroupedList>
        <DetailRow color="plum" icon={<Heart />} label="Ngày cưới">{adminDate(w.date)}</DetailRow>
        {w.events.length > 0 && <DetailRow color="gold" icon={<CalendarHeart />} label="Lễ, tiệc">{w.events.map((e) => <span key={e.id} className="block">{e.name || "Lễ chưa có tên"}, {[e.time, adminDate(e.date)].filter(Boolean).join(" ")}</span>)}</DetailRow>}
        <DetailRow color="blue" icon={<Images />} label="Ảnh">{w.photos} ảnh</DetailRow>
        <DetailRow color="green" icon={<UserCheck />} label="Khách trả lời">{w.responses} câu trả lời</DetailRow>
      </GroupedList>
      <GroupedList>
        <DetailRow color="gray" icon={<Clock />} label="Xuất bản">{when(w.publishedAt)}</DetailRow>
        <DetailRow color="gray" icon={<Clock />} label="Cập nhật">{when(w.updatedAt)}</DetailRow>
      </GroupedList>
      {w.slug && (w.status === "dang-mo" || w.status === "dang-khoa") && <GroupedList><li><a href={`/${w.slug}`} target="_blank" rel="noreferrer" className={rowAction}><ActionRow color="rose" icon={<ExternalLink />} chevron>Xem thiệp</ActionRow></a></li></GroupedList>}
      {w.slug && <ModerationActions key={w.status} wedding={w} onChanged={(next) => { setW(next); onChanged(next); }} />}
    </>
  );
}
