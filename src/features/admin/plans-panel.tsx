"use client";

import { Pencil } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { LogoLoader } from "@/components/logo-loader";
import { Badge } from "@/components/ui/badge";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FeatureList } from "@/components/feature-list";
import { featuresOf, formatMoney, planIds, type PlanId, type Plans } from "@/lib/plans";
import { AdminData } from "./admin-data";
import { getPlansAsAdmin } from "./order-actions";
import { PackList } from "./pack-list";
import { PlanForm } from "./plan-form";
import type { Pack } from "@/features/studio/schema";

export type PlansView = { plans: Plans; freeTemplates: string[]; packs: Pack[] };

export function PlansPanel() {
  return (
    <AdminData load={getPlansAsAdmin} input={undefined} loading={<div className="grid gap-4 lg:grid-cols-3"><LogoLoader />{planIds.map((id) => <Skeleton key={id} className="h-72 rounded-3xl" />)}</div>}>
      {(view) => <PlanCards initial={view} />}
    </AdminData>
  );
}

function PlanCards({ initial }: { initial: PlansView }) {
  const [plans, setPlans] = useState(initial.plans);
  const [editing, setEditing] = useState<PlanId>("full");
  const [visit, setVisit] = useState(0);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState("");
  const opener = useRef<HTMLButtonElement>(null);
  return (
    <>
      <p role="status" className="mb-4 text-muted-foreground">{saved || "Khách thấy đúng như dưới đây ở trang chủ và trang đăng ký gói."}</p>
      <ul aria-label="Các gói" className="grid items-start gap-4 lg:grid-cols-3">
        {planIds.map((id) => {
          const p = plans[id];
          return (
            <li key={id} aria-label={p.name} className="rounded-3xl bg-background p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="min-w-0 font-semibold wrap-anywhere">{p.name}</h2>
                {id !== "free" && <Badge variant={p.open ? "success" : "warning"}>{p.open ? "Đang nhận đăng ký" : "Ngừng nhận"}</Badge>}
              </div>
              <p className="text-title font-semibold tabular-nums">{formatMoney(p.price)}</p>
              {p.note && <p className="text-muted-foreground wrap-anywhere">{p.note}</p>}
              <FeatureList features={featuresOf(plans, id, initial.freeTemplates)} className="my-4" />
              <Button variant="outline" className="w-full" aria-label={`Sửa gói ${p.name}`} onClick={(e) => { opener.current = e.currentTarget; setEditing(id); setVisit((n) => n + 1); setOpen(true); }}><Pencil aria-hidden="true" className="size-5" />Sửa</Button>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-sm text-muted-foreground">Mẫu nào miễn phí thì chọn ở <Link href="/quan-tri/mau-thiep" className="font-medium text-primary underline underline-offset-4">Mẫu thiệp</Link>.</p>
      <PackList initial={initial.packs} />
      <BottomSheet open={open} onClose={() => setOpen(false)} onClosed={() => opener.current?.focus({ preventScroll: true })} title={`Gói ${plans[editing].name}`}>
        <PlanForm key={visit} plan={plans[editing]} onSaved={(next) => { setPlans(next); setSaved(`Đã lưu gói ${next[editing].name}. Website đã đổi theo.`); setOpen(false); }} />
      </BottomSheet>
    </>
  );
}
