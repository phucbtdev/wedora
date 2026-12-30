"use client";

import { Check, Flag, Globe, Lock, LockOpen, type LucideIcon } from "lucide-react";
import { useState, useTransition } from "react";
import { ActionRow, GroupedList, rowAction } from "@/components/ui/grouped-list";
import { formatDateTime } from "@/lib/dates";
import { reasonKeys, reasonLabel, reportReasons, type ReportReason } from "@/lib/report-reasons";
import { moderateWedding } from "./actions";
import { Confirm } from "@/components/confirm";
import type { Moderation } from "./filters";
import type { WeddingDetail } from "./repository";

type Change = Moderation["change"];

const changes: Record<Change, { label: string; doing: string; icon: LucideIcon; color: "green" | "red" | "gray" | "gold"; risky?: boolean; ask: string; effect: string }> = {
  dismiss: { label: "Bỏ qua báo cáo", doing: "Đang bỏ qua…", icon: Check, color: "green", ask: "Bỏ qua các báo cáo này?", effect: "Thiệp vẫn mở như thường và rời khỏi danh sách bị báo cáo." },
  unlist: { label: "Gỡ khỏi trang Các cặp đôi", doing: "Đang gỡ…", icon: Globe, color: "gold", ask: "Gỡ thiệp khỏi trang Các cặp đôi?", effect: "Khách có link vẫn xem được thiệp. Cặp đôi bật lại được; muốn chặn hẳn thì khoá thiệp." },
  lock: { label: "Khoá thiệp", doing: "Đang khoá…", icon: Lock, color: "red", risky: true, ask: "Khoá thiệp này?", effect: "Khách không xem và không trả lời được nữa, thiệp rời trang Các cặp đôi. Cặp đôi thấy lý do dưới đây và vẫn sửa được nội dung, nhưng chỉ quản trị mở khoá được." },
  unlock: { label: "Mở khoá thiệp", doing: "Đang mở khoá…", icon: LockOpen, color: "green", ask: "Mở khoá thiệp này?", effect: "Khách xem và trả lời lại được như trước, trừ khi cặp đôi đang tự ẩn thiệp." },
};

/** Chỉ hiện vài báo cáo mới nhất, để nút khoá không bị đẩy xuống quá xa. */
const SHOWN = 5;

export function ReportList({ reports }: { reports: WeddingDetail["openReports"] }) {
  return (
    <section aria-label="Báo cáo của khách" className="rounded-3xl bg-background p-5">
      <h3 className="flex items-center gap-2 font-semibold"><Flag aria-hidden="true" className="size-5 shrink-0 text-destructive" />{reports.length} báo cáo chưa xem</h3>
      <ul className="mt-2">
        {reports.slice(0, SHOWN).map((r) => (
          <li key={r.id} className="border-t border-border py-3 first:border-t-0 last:pb-0">
            <p className="font-medium">{reasonLabel(r.reason)}</p>
            {r.note && <p className="whitespace-pre-line wrap-anywhere">{r.note}</p>}
            <p className="text-sm text-muted-foreground">{formatDateTime(r.createdAt)}</p>
          </li>
        ))}
      </ul>
      {reports.length > SHOWN && <p className="border-t border-border pt-3 text-sm text-muted-foreground">Và {reports.length - SHOWN} báo cáo cũ hơn.</p>}
    </section>
  );
}

export function ModerationActions({ wedding: w, onChanged }: { wedding: WeddingDetail; onChanged: (w: WeddingDetail) => void }) {
  const [asking, setAsking] = useState<Change | null>(null);
  const [reason, setReason] = useState<ReportReason>(w.openReports[0] ? (reasonKeys.find((k) => k === w.openReports[0]!.reason) ?? "khac") : "lua-dao");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const possible: Change[] = w.lockedReason ? ["unlock"] : [...(w.openReports.length > 0 ? (["dismiss"] as const) : []), ...(w.listed ? (["unlist"] as const) : []), "lock"];

  const run = (change: Change) =>
    start(async () => {
      setError("");
      try {
        const next = await moderateWedding(change === "lock" ? { id: w.id, change, reason } : { id: w.id, change });
        if (!next) return setError("Thiệp không còn nữa, hoặc phiên quản trị đã hết. Hãy tải lại trang.");
        onChanged(next);
        setAsking(null);
      } catch {
        setError("Chưa đổi được. Hãy kiểm tra mạng rồi thử lại.");
      }
    });

  if (!asking) {
    return (
      <GroupedList>
        {possible.map((c) => {
          const { label, icon: Icon, color } = changes[c];
          return <li key={c}><button type="button" className={rowAction} onClick={() => setAsking(c)}><ActionRow color={color} icon={<Icon />}>{label}</ActionRow></button></li>;
        })}
      </GroupedList>
    );
  }
  const { effect, ...text } = changes[asking];
  return (
    <Confirm {...text} pending={pending} error={error} onCancel={() => { setAsking(null); setError(""); }} onConfirm={() => run(asking)}>
      <p>{effect}</p>
      {asking === "lock" && (
        <fieldset className="min-w-0">
          <legend className="font-medium">Lý do khoá</legend>
          {reasonKeys.map((key) => (
            <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3 py-1.5"><input type="radio" name="ly-do" checked={reason === key} onChange={() => setReason(key)} className="size-5 shrink-0 accent-primary" />{reportReasons[key]}</label>
          ))}
        </fieldset>
      )}
    </Confirm>
  );
}
