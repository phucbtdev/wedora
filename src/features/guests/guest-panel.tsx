"use client";

import Link from "next/link";
import { planCeiling, planHref } from "@/lib/plans";
import { ClipboardPaste, UserPlus, Users } from "lucide-react";
import { useRef, useState } from "react";
import { UndoToast } from "@/components/undo-toast";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import type { RsvpResponse } from "@/features/rsvp/schema";
import { changeGuest } from "./actions";
import { GuestForm } from "./guest-form";
import { GuestList } from "./guest-list";
import { GuestSheet } from "./guest-sheet";
import { statusOf, type InviteInfo } from "./guests";
import { PasteForm } from "./paste-form";
import type { Guest } from "./schema";
import { useSave } from "@/lib/use-save";

type Props = { weddingId: string; guests: Guest[]; limit: number; responses: RsvpResponse[]; events: { id: string; name: string }[]; invite: InviteInfo; onReload: () => Promise<void> };

export function GuestPanel({ weddingId, guests, limit, responses, events, invite, onReload }: Props) {
  const [adding, setAdding] = useState<"one" | "paste" | null>(null);
  // Giữ khách vừa xem khi đóng, để nội dung không biến mất trong lúc tấm trượt xuống. `visit` để mỗi lần mở là về phần chi tiết.
  const [selected, setSelected] = useState<{ guest: Guest; visit: number } | null>(null);
  const [open, setOpen] = useState(false);
  const [removed, setRemoved] = useState<Guest | null>(null);
  const opener = useRef<HTMLElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const { error, save } = useSave(onReload);

  const byGuest = new Map(responses.flatMap((r) => (r.guestId ? [[r.guestId, r] as const] : [])));
  const count = (test: (s: ReturnType<typeof statusOf>) => boolean) => guests.filter((g) => test(statusOf(g, byGuest.get(g.id)))).length;
  const guest = selected && (guests.find((g) => g.id === selected.guest.id) ?? selected.guest);
  const focusBack = () => (opener.current?.isConnected ? opener.current : addButton.current)?.focus({ preventScroll: true });
  const start = (kind: "one" | "paste", from: HTMLElement) => {
    opener.current = from;
    setAdding(kind);
  };
  const setDeleted = (g: Guest, value: boolean) => save(() => changeGuest(weddingId, { type: "deleted", id: g.id, value }), () => setRemoved(value ? g : null));

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start">
        <div className="rounded-3xl bg-background p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-muted-foreground">Danh sách khách</p>
              <p className="text-xl font-medium"><span className="text-display font-semibold">{guests.length}</span> lời mời</p>
            </div>
            <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-3xl bg-primary/10 text-primary"><Users className="size-8" /></span>
          </div>
          <p className="mt-1 text-muted-foreground">
            {guests.length === 0 ? "Thêm khách để mỗi người có link riêng: mở thiệp là thấy tên mình, và bạn biết ai chưa trả lời." : `${count((s) => s === "unsent")} chưa gửi, ${count((s) => s === "waiting")} chờ trả lời, ${count((s) => s === "coming" || s === "declined")} đã trả lời`}
          </p>
          <div className="mt-4 flex flex-wrap gap-3 *:flex-1">
            <Button ref={addButton} size="lg" onClick={(e) => start("one", e.currentTarget)}><UserPlus aria-hidden="true" className="size-5" />Thêm khách</Button>
            <Button size="lg" variant="outline" onClick={(e) => start("paste", e.currentTarget)}><ClipboardPaste aria-hidden="true" className="size-5" />Dán danh sách</Button>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{guests.length < limit ? `Còn thêm được ${limit - guests.length} khách.` : `Đã đủ ${limit} khách. Người khác vẫn mời được bằng link chung.`}{guests.length >= limit && limit < planCeiling.guests && <> <Link href={planHref(undefined, weddingId)} className="font-medium text-primary underline underline-offset-4">Nâng gói để thêm khách</Link></>}</p>
          {error && <p role="alert" className="mt-3 font-medium text-destructive">{error}</p>}
        </div>
        {guests.length > 0 && <GuestList guests={guests} responses={byGuest} onOpen={(g, from) => { opener.current = from; setSelected((s) => ({ guest: g, visit: (s?.visit ?? 0) + 1 })); setOpen(true); }} />}
      </div>
      <BottomSheet open={adding === "one"} onClose={() => setAdding(null)} onClosed={focusBack} title="Thêm khách"><GuestForm weddingId={weddingId} onReload={onReload} /></BottomSheet>
      <BottomSheet open={adding === "paste"} onClose={() => setAdding(null)} onClosed={focusBack} title="Dán danh sách"><PasteForm weddingId={weddingId} guests={guests} onReload={onReload} onDone={() => setAdding(null)} /></BottomSheet>
      {guest && <GuestSheet key={selected.visit} weddingId={weddingId} guest={guest} response={byGuest.get(guest.id)} events={events} invite={invite} open={open} onClose={() => setOpen(false)} onClosed={focusBack} onReload={onReload} onDelete={(g) => { setOpen(false); setDeleted(g, true); }} />}
      <UndoToast label={removed ? `Đã xoá ${removed.name} khỏi danh sách.` : undefined} onUndo={() => removed && setDeleted(removed, false)} onClose={() => setRemoved(null)} />
    </>
  );
}
