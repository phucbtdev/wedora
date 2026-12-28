"use client";

import { Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { Label } from "@/components/ui/label";
import { formatDateTime } from "@/lib/dates";
import { eventHosts } from "@/lib/wedding-view";
import type { RsvpResponse } from "./schema";

const filters = {
  all: { label: "Tất cả", test: () => true },
  coming: { label: "Sẽ đến", test: (r: RsvpResponse) => r.attending },
  declined: { label: "Không đến", test: (r: RsvpResponse) => !r.attending },
  groom: { label: "Khách nhà trai", test: (r: RsvpResponse) => r.side === "groom" },
  bride: { label: "Khách nhà gái", test: (r: RsvpResponse) => r.side === "bride" },
};
type Filter = keyof typeof filters;

type Props = { events: { id: string; name: string }[]; responses: RsvpResponse[]; onDelete: (r: RsvpResponse) => void };

export function ResponseList({ events, responses, onDelete }: Props) {
  const id = useId();
  const [filter, setFilter] = useState<Filter>("all");
  const shown = responses.filter(filters[filter].test);
  return (
    <section aria-labelledby={`${id}-title`} className="mt-10 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id={`${id}-title`} className="text-xl font-semibold">Từng khách</h2>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-filter`}>Hiện</Label>
          <select id={`${id}-filter`} value={filter} onChange={(e) => setFilter(e.target.value as Filter)} className="h-11 rounded-lg border border-input bg-background px-3 text-base">
            {(Object.keys(filters) as Filter[]).map((k) => <option key={k} value={k}>{filters[k].label} ({responses.filter(filters[k].test).length})</option>)}
          </select>
        </div>
      </div>
      {shown.length === 0 && <p className="mt-6 text-muted-foreground">Không có câu trả lời nào trong nhóm này.</p>}
      <ul className="mt-4 divide-y divide-border border-y border-border">
        {shown.map((r) => (
          <li key={r.id} className="flex items-start gap-3 py-4">
            <div className="min-w-0 flex-1 wrap-break-word">
              <p className="font-semibold">{r.guestName}</p>
              <p>
                <span className={r.attending ? "font-medium text-success" : "font-medium text-muted-foreground"}>{r.attending ? `Sẽ đến, ${r.partySize} người` : "Không đến được"}</span>
                {r.attending && `: ${events.filter((e) => r.eventIds.includes(e.id)).map((e) => e.name).join(", ") || "lễ đã bị xoá khỏi thiệp"}`}
              </p>
              {r.note && <p className="mt-1 whitespace-pre-line">Ghi chú: {r.note}</p>}
              <p className="mt-1 text-sm text-muted-foreground">Khách {eventHosts[r.side].toLowerCase()} · {formatDateTime(r.updatedAt)}{r.updatedAt !== r.createdAt && " (đã sửa)"}</p>
            </div>
            <button type="button" onClick={() => onDelete(r)} aria-label={`Xoá câu trả lời của ${r.guestName}`} className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-muted"><Trash2 aria-hidden="true" className="size-5" /></button>
          </li>
        ))}
      </ul>
    </section>
  );
}
