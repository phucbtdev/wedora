"use client";

import { ChevronRight, Clock, MailPlus, UserCheck, UserX } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { GroupedList, GroupedRow, rowAction } from "@/components/ui/grouped-list";
import { Input } from "@/components/ui/input";
import type { RsvpResponse } from "@/features/rsvp/schema";
import { eventHosts } from "@/lib/wedding-view";
import { matchesFilter, statusOf, type GuestFilter, type GuestStatus } from "./guests";
import type { Guest } from "./schema";

const statuses: Record<GuestStatus, { label: string; icon: typeof Clock; tone: string; text: string }> = {
  unsent: { label: "Chưa gửi", icon: MailPlus, tone: "bg-warning/15 text-warning", text: "text-warning" },
  waiting: { label: "Chờ trả lời", icon: Clock, tone: "bg-border text-muted-foreground", text: "text-muted-foreground" },
  coming: { label: "Sẽ đến", icon: UserCheck, tone: "bg-success/15 text-success", text: "text-success" },
  declined: { label: "Báo bận", icon: UserX, tone: "bg-border text-muted-foreground", text: "text-muted-foreground" },
};
const PAGE = 50;
const select = "h-11 min-w-0 rounded-full bg-transparent px-3 text-base font-medium text-primary";

type Props = { guests: Guest[]; responses: Map<string, RsvpResponse>; onOpen: (guest: Guest, opener: HTMLElement) => void };

export function GuestList({ guests, responses, onOpen }: Props) {
  const [filter, setFilter] = useState<GuestFilter>({ q: "", status: "all", side: "all" });
  const [limit, setLimit] = useState(PAGE);
  const change = (next: Partial<GuestFilter>) => {
    setFilter((f) => ({ ...f, ...next }));
    setLimit(PAGE);
  };
  const shown = guests.map((guest) => ({ guest, response: responses.get(guest.id), status: statusOf(guest, responses.get(guest.id)) })).filter((r) => matchesFilter(r.guest, r.status, filter));

  return (
    <section aria-labelledby="danh-sach-khach">
      <h2 id="danh-sach-khach" className="mb-2 pl-4 font-semibold text-muted-foreground">Danh sách ({shown.length})</h2>
      {/* Để trình duyệt tự giữ chữ đang gõ, cho bộ gõ tiếng Việt không mất dấu. */}
      <Input type="search" aria-label="Tìm khách" maxLength={80} autoComplete="off" placeholder="Tìm theo tên hoặc ghi chú" onChange={(e) => change({ q: e.target.value })} />
      <div className="my-1 flex justify-between gap-2">
        <select aria-label="Trạng thái" value={filter.status} onChange={(e) => change({ status: e.target.value as GuestFilter["status"] })} className={select}>
          <option value="all">Mọi trạng thái</option>
          {(Object.keys(statuses) as GuestStatus[]).map((s) => <option key={s} value={s}>{statuses[s].label}</option>)}
        </select>
        <select aria-label="Khách của" value={filter.side} onChange={(e) => change({ side: e.target.value as GuestFilter["side"] })} className={`${select} text-right`}>
          <option value="all">Cả hai nhà</option>
          <option value="groom">{eventHosts.groom}</option>
          <option value="bride">{eventHosts.bride}</option>
        </select>
      </div>
      {shown.length === 0 ? (
        <p className="rounded-3xl bg-background p-5 text-muted-foreground">Không có khách nào khớp. Hãy đổi từ khoá hoặc bộ lọc.</p>
      ) : (
        <GroupedList>
          {shown.slice(0, limit).map(({ guest, response, status }) => {
            const { label, icon: Icon, tone, text } = statuses[status];
            return (
              <li key={guest.id}>
                <button type="button" aria-haspopup="dialog" className={rowAction} onClick={(e) => onOpen(guest, e.currentTarget)}>
                  <GroupedRow icon={<span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-full ${tone}`}><Icon className="size-5.5" /></span>} className="min-h-16">
                    <span className="min-w-0 flex-1">
                      <span className="block wrap-anywhere">{guest.name}</span>
                      <span className="block text-sm font-normal text-muted-foreground">{eventHosts[guest.side]}, mời {guest.maxParty} người</span>
                    </span>
                    <span className={`shrink-0 text-sm ${text}`}>{response?.attending ? `Đến ${response.partySize} người` : label}</span>
                    <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-input" />
                  </GroupedRow>
                </button>
              </li>
            );
          })}
        </GroupedList>
      )}
      {shown.length > limit && <Button variant="outline" size="lg" className="mt-3 w-full" onClick={() => setLimit((n) => n + PAGE)}>Hiện thêm khách</Button>}
    </section>
  );
}
