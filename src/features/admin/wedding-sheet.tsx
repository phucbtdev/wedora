"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/dates";
import { getWedding } from "./actions";
import { AdminData } from "./admin-data";
import type { WeddingDetail, WeddingItem } from "./repository";
import { adminDate, coupleName, StatusBadge } from "./wedding-list";

export function WeddingSheet({ wedding, onClose, onClosed }: { wedding: WeddingItem | null; onClose: () => void; /** Trả con trỏ về nút vừa bấm */ onClosed: () => void }) {
  return (
    <Sheet open={wedding !== null} onOpenChange={(open) => !open && onClose()}>
      {wedding && (
        <SheetContent onCloseAutoFocus={(e) => { e.preventDefault(); onClosed(); }}>
          <SheetHeader><SheetTitle>{coupleName(wedding)}</SheetTitle><SheetDescription>{wedding.email}</SheetDescription></SheetHeader>
          <div className="px-6 pb-8">
            <AdminData key={wedding.id} load={getWedding} input={wedding.id} loading={<Skeleton className="h-72" />}>{(w) => <Detail wedding={w} />}</AdminData>
          </div>
        </SheetContent>
      )}
    </Sheet>
  );
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-0.5 border-t border-border py-3"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="wrap-anywhere">{children}</dd></div>
);
const when = (iso: string | null) => (iso ? formatDateTime(iso) : "Chưa có");

function Detail({ wedding: w }: { wedding: WeddingDetail }) {
  return (
    <>
      <StatusBadge status={w.status} />
      <dl className="mt-4">
        <Row label="Đường link">{w.slugs.length > 0 ? <ul>{w.slugs.map((s) => <li key={s}>/{s}{w.slugs.length > 1 && s === w.slug && " (đang dùng)"}</li>)}</ul> : "Chưa có"}</Row>
        <Row label="Mẫu thiệp">{w.template || "Chưa chọn"}</Row>
        <Row label="Ngày cưới">{adminDate(w.date)}</Row>
        {w.events.length > 0 && <Row label="Lễ và tiệc"><ul>{w.events.map((e) => <li key={e.id}>{e.name || "Lễ chưa có tên"}, {[e.time, adminDate(e.date)].filter(Boolean).join(" ")}</li>)}</ul></Row>}
        <Row label="Ảnh">{w.photos} ảnh</Row>
        <Row label="Khách trả lời">{w.responses} câu trả lời</Row>
        <Row label="Xuất bản lần đầu">{when(w.publishedAt)}</Row>
        <Row label="Cập nhật gần nhất">{when(w.updatedAt)}</Row>
      </dl>
      {w.slug && w.status === "dang-mo" && <Button asChild variant="outline" className="mt-3"><a href={`/${w.slug}`} target="_blank" rel="noreferrer">Xem thiệp</a></Button>}
    </>
  );
}
