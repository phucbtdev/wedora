"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

type Props = { ask: string; children: ReactNode; label: string; doing: string; risky?: boolean; pending: boolean; error: string; onCancel: () => void; onConfirm: () => void };

/** Hỏi lại trước một thay đổi của quản trị. Con trỏ đứng ở nút an toàn. */
export function Confirm({ ask, children, label, doing, risky, pending, error, onCancel, onConfirm }: Props) {
  return (
    <div role="group" aria-label={ask} className="flex flex-col gap-3 rounded-3xl bg-background p-5">
      <p className="font-semibold">{ask}</p>
      {children}
      <Button autoFocus variant="outline" size="lg" disabled={pending} onClick={onCancel}>Để nguyên</Button>
      <Button variant={risky ? "destructive" : "default"} size="lg" disabled={pending} onClick={onConfirm}>{pending ? doing : label}</Button>
      {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
    </div>
  );
}
