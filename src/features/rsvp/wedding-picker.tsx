"use client";

import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId } from "react";
import { Label } from "@/components/ui/label";
import { useAccount } from "@/features/publish/account-store";
import { newsOf } from "@/features/publish/weddings";

/** Chọn thiệp để xem khách. Chỉ hiện khi tài khoản có từ hai thiệp. */
export function WeddingPicker({ weddingId }: { weddingId: string }) {
  const id = useId();
  const router = useRouter();
  const account = useAccount();
  if (typeof account !== "object" || account.state !== "signed-in" || account.weddings.length < 2) return null;
  return (
    <div className="mb-4 max-w-[360px]">
      <Label htmlFor={id} className="pl-1">Thiệp</Label>
      <div className="relative mt-1.5">
        <select id={id} value={weddingId} onChange={(e) => router.replace(`/khach-moi?thiep=${e.target.value}`)} className="min-h-12 w-full appearance-none truncate rounded-2xl border border-input bg-background pr-11 pl-4 text-base">
          {account.weddings.map((w) => <option key={w.weddingId} value={w.weddingId}>{w.couple} (/{w.slug}){newsOf(w) > 0 && `, ${newsOf(w)} mới`}</option>)}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-muted-foreground" />
      </div>
    </div>
  );
}
