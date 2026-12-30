"use client";

import { ArrowLeft, CalendarHeart, ExternalLink, HouseHeart, Link2, MailOpen, MessageCircleHeart, NotebookPen, Pencil, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { Confirm } from "@/components/confirm";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { ActionRow, DetailRow, GroupedList, rowAction } from "@/components/ui/grouped-list";
import type { RsvpResponse } from "@/features/rsvp/schema";
import { eventHosts } from "@/lib/wedding-view";
import { changeGuest } from "./actions";
import { AnswerForm } from "./answer-form";
import { GuestForm } from "./guest-form";
import { addressOf, guestPath, type InviteInfo } from "./guests";
import { InviteCard } from "./invite-card";
import type { Guest } from "./schema";
import { useSave } from "@/lib/use-save";

type Props = {
  weddingId: string; guest: Guest; response: RsvpResponse | undefined; events: { id: string; name: string }[]; invite: InviteInfo;
  open: boolean; onClose: () => void; onClosed: () => void; onReload: () => Promise<void>; onDelete: (guest: Guest) => void;
};

const titles = { edit: "Sửa thông tin khách", answer: "Ghi câu trả lời" };

export function GuestSheet({ weddingId, guest, response, events, invite, open, onClose, onClosed, onReload, onDelete }: Props) {
  const [view, setView] = useState<"detail" | "edit" | "answer" | "link">("detail");
  const { pending, error, save } = useSave(onReload);
  const back = () => setView("detail");
  const attended = events.filter((e) => response?.eventIds.includes(e.id)).map((e) => e.name).join(", ");
  const form = view === "edit" || view === "answer";

  return (
    <BottomSheet open={open} onClose={onClose} onClosed={onClosed} title={form ? titles[view] : guest.name}>
      {form && <Button variant="outline" className="self-start" onClick={back}><ArrowLeft aria-hidden="true" className="size-5" />Quay lại</Button>}
      {view === "edit" && <GuestForm weddingId={weddingId} guest={guest} onReload={onReload} onDone={back} />}
      {view === "answer" && <AnswerForm weddingId={weddingId} guest={guest} response={response} events={events} onReload={onReload} onDone={back} />}
      {view === "link" && (
        <Confirm ask={`Đổi link riêng của ${guest.name}?`} label="Đổi link" doing="Đang đổi…" pending={pending} error={error} onCancel={back} onConfirm={() => save(() => changeGuest(weddingId, { type: "link", id: guest.id }), back)}>
          <p>Link đã gửi vẫn mở được thiệp, nhưng không còn tên khách và câu trả lời của họ. Bạn cần gửi lại lời mời với link mới.</p>
        </Confirm>
      )}
      {view === "detail" && (
        <>
          <InviteCard weddingId={weddingId} guest={guest} invite={invite} onReload={onReload} />
          <GroupedList>
            <DetailRow color="plum" icon={<MailOpen />} label="Trên thiệp">{addressOf(guest)}</DetailRow>
            <DetailRow color="rose" icon={<HouseHeart />} label="Khách của">{eventHosts[guest.side]}</DetailRow>
            <DetailRow color="blue" icon={<Users />} label="Mời tối đa">{guest.maxParty} người</DetailRow>
            <DetailRow color={response?.attending ? "green" : "gray"} icon={<MessageCircleHeart />} label="Trả lời">{!response ? "Chưa trả lời" : response.attending ? `Sẽ đến, ${response.partySize} người` : "Báo bận"}</DetailRow>
            {response?.attending && <DetailRow color="plum" icon={<CalendarHeart />} label="Tham dự">{attended || "Lễ đã bị xoá khỏi thiệp"}</DetailRow>}
            {response?.note && <DetailRow color="gold" icon={<NotebookPen />} label="Khách nhắn">{response.note}</DetailRow>}
            {guest.note && <DetailRow color="gold" icon={<NotebookPen />} label="Ghi chú">{guest.note}</DetailRow>}
          </GroupedList>
          <GroupedList>
            <li><button type="button" className={rowAction} onClick={() => setView("answer")}><ActionRow color="green" icon={<MessageCircleHeart />} chevron>{response ? "Sửa câu trả lời" : "Ghi câu trả lời giúp khách"}</ActionRow></button></li>
            <li><button type="button" className={rowAction} onClick={() => setView("edit")}><ActionRow color="plum" icon={<Pencil />} chevron>Sửa thông tin</ActionRow></button></li>
            {invite.visible && <li><a href={guestPath(invite.slug, guest.code)} target="_blank" rel="noreferrer" className={rowAction}><ActionRow color="rose" icon={<ExternalLink />} chevron>Xem thiệp như khách này</ActionRow></a></li>}
            <li><button type="button" className={rowAction} onClick={() => setView("link")}><ActionRow color="blue" icon={<Link2 />} chevron>Đổi link riêng</ActionRow></button></li>
          </GroupedList>
          <GroupedList>
            <li><button type="button" onClick={() => onDelete(guest)} className={`${rowAction} flex min-h-14 items-center justify-center gap-2 text-destructive`}><Trash2 aria-hidden="true" className="size-5" />Xoá khỏi danh sách</button></li>
          </GroupedList>
        </>
      )}
    </BottomSheet>
  );
}
