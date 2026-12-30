"use client";

import { ChevronRight, Link2, UserCheck, Users, UserX } from "lucide-react";
import { useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { GroupedList, GroupedRow, rowAction } from "@/components/ui/grouped-list";
import { segment, segmentedTrack } from "@/components/ui/segmented";
import type { Guest } from "@/features/guests/schema";
import { eventHosts } from "@/lib/wedding-view";
import { ResponseSheet } from "./response-sheet";
import type { RsvpResponse } from "./schema";
import { isNew } from "./is-new";

const answers = {
  all: { label: "Tất cả", icon: Users, test: () => true },
  coming: { label: "Sẽ đến", icon: UserCheck, test: (r: RsvpResponse) => r.attending },
  declined: { label: "Báo bận", icon: UserX, test: (r: RsvpResponse) => !r.attending },
};
type Answer = keyof typeof answers;

type Props = { weddingId: string; events: { id: string; name: string }[]; responses: RsvpResponse[]; guests: Guest[]; /** Gửi sau mốc này là mới */ seenAt: string; onReload: () => Promise<void>; onDelete: (r: RsvpResponse) => void };

export function ResponseList({ weddingId, events, responses, guests, seenAt, onReload, onDelete }: Props) {
  const [answer, setAnswer] = useState<Answer>("all");
  const [side, setSide] = useState<"all" | "groom" | "bride">("all");
  const [onlyUnmatched, setOnlyUnmatched] = useState(false);
  // Chưa lập danh sách thì không có gì để đối chiếu, nên không nhắc.
  const unmatched = guests.length > 0 ? responses.filter((r) => !r.guestId).length : 0;
  const filtering = onlyUnmatched && unmatched > 0;
  // Giữ lại khách vừa xem khi đóng, để nội dung không biến mất trong lúc tấm trượt xuống.
  const [selected, setSelected] = useState<RsvpResponse | null>(null);
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const shown = responses.filter((r) => answers[answer].test(r) && (side === "all" || r.side === side) && (!filtering || !r.guestId));

  return (
    <section aria-labelledby="cau-tra-loi">
      <div className="mb-2 flex items-center justify-between gap-3 pl-4">
        <h2 ref={title} id="cau-tra-loi" tabIndex={-1} className="font-semibold text-muted-foreground outline-none">Câu trả lời ({shown.length})</h2>
        <select aria-label="Khách của" value={side} onChange={(e) => setSide(e.target.value as typeof side)} className="h-11 rounded-full bg-transparent px-3 text-right text-base font-medium text-primary">
          <option value="all">Cả hai nhà</option>
          <option value="groom">{eventHosts.groom}</option>
          <option value="bride">{eventHosts.bride}</option>
        </select>
      </div>
      <div role="group" aria-label="Lọc câu trả lời" className={`mb-3 ${segmentedTrack}`}>
        {(Object.keys(answers) as Answer[]).map((key) => {
          const { label, icon: Icon } = answers[key];
          return <button key={key} type="button" aria-pressed={key === answer} onClick={() => setAnswer(key)} className={`${segment} whitespace-nowrap`}><Icon aria-hidden="true" className="size-4.5 shrink-0" />{label}</button>;
        })}
      </div>
      {unmatched > 0 && (
        <button type="button" aria-pressed={filtering} onClick={() => setOnlyUnmatched(!filtering)} className="mb-3 flex min-h-14 w-full items-center gap-3 rounded-3xl bg-background px-4 py-2 text-left">
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-warning text-primary-foreground"><Link2 className="size-5" /></span>
          <span className="min-w-0 flex-1"><span className="block font-medium">{unmatched} câu trả lời chưa đối chiếu</span><span className="block text-sm text-muted-foreground">Gửi từ link chung, chưa ghép với danh sách khách</span></span>
          <span className="shrink-0 font-medium text-primary">{filtering ? "Xem hết" : "Lọc"}</span>
        </button>
      )}
      {shown.length === 0 ? (
        <p className="rounded-3xl bg-background p-5 text-muted-foreground">Không có câu trả lời nào trong nhóm này.</p>
      ) : (
        <GroupedList>
          {shown.map((r) => (
            <li key={r.id}>
              <button type="button" aria-haspopup="dialog" className={rowAction} onClick={(e) => { opener.current = e.currentTarget; setSelected(r); setOpen(true); }}>
                <GroupedRow icon={<StatusIcon attending={r.attending} />} className="min-h-16">
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 wrap-anywhere">{r.guestName}{isNew(r.sentAt, seenAt) && <Badge className="bg-primary/10 text-primary">Mới</Badge>}</span>
                    <span className="block text-sm font-normal text-muted-foreground">{eventHosts[r.side]}</span>
                    {r.note && <span className="block truncate text-sm font-normal text-muted-foreground">Ghi chú: {r.note}</span>}
                  </span>
                  <span className={`shrink-0 text-sm ${r.attending ? "text-success" : "text-muted-foreground"}`}>{r.attending ? `${r.partySize} người` : "Báo bận"}</span>
                  <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-input" />
                </GroupedRow>
              </button>
            </li>
          ))}
        </GroupedList>
      )}
      <ResponseSheet
        key={selected?.id}
        weddingId={weddingId}
        // Lấy bản mới nhất, vì ghép với khách là tên và bên đổi theo.
        response={responses.find((r) => r.id === selected?.id) ?? selected}
        guests={guests}
        waiting={guests.filter((g) => !responses.some((r) => r.guestId === g.id))}
        onReload={onReload}
        open={open}
        events={events}
        onClose={() => setOpen(false)}
        // Khách vừa bị xoá thì dòng của họ không còn, nên đưa con trỏ về tiêu đề danh sách.
        onClosed={() => (opener.current?.isConnected ? opener.current : title.current)?.focus({ preventScroll: true })}
        onDelete={(r) => { setOpen(false); onDelete(r); }}
      />
    </section>
  );
}

const StatusIcon = ({ attending }: { attending: boolean }) => (
  <span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-full ${attending ? "bg-success/15 text-success" : "bg-border text-muted-foreground"}`}>{attending ? <UserCheck className="size-5.5" /> : <UserX className="size-5.5" />}</span>
);
