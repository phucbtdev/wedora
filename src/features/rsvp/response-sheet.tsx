import { CalendarHeart, Check, Clock, HouseHeart, MessageCircleHeart, NotebookPen, Trash2, Users, X } from "lucide-react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { DetailRow, GroupedList, GroupedRow, IconTile, rowAction } from "@/components/ui/grouped-list";
import { formatDateTime } from "@/lib/dates";
import { MatchGuest } from "@/features/guests/match-guest";
import type { Guest } from "@/features/guests/schema";
import { eventHosts } from "@/lib/wedding-view";
import type { RsvpResponse } from "./schema";

type Props = { weddingId: string; response: RsvpResponse | null; guests: Guest[]; /** Khách chưa có câu trả lời, để ghép */ waiting: Guest[]; onReload: () => Promise<void>; open: boolean; events: { id: string; name: string }[]; onClose: () => void; onClosed: () => void; onDelete: (r: RsvpResponse) => void };

export function ResponseSheet({ weddingId, response: r, guests, waiting, open, events, onReload, onClose, onClosed, onDelete }: Props) {
  if (!r) return null;
  const attended = events.filter((e) => r.eventIds.includes(e.id)).map((e) => e.name).join(", ");
  return (
    <BottomSheet open={open} onClose={onClose} onClosed={onClosed} title={r.guestName}>
      <GroupedList>
        <DetailRow color={r.attending ? "green" : "gray"} icon={<MessageCircleHeart />} label="Trả lời">
          <span className={`inline-flex items-center gap-1 font-medium ${r.attending ? "text-success" : ""}`}>{r.attending ? <Check aria-hidden="true" className="size-4" /> : <X aria-hidden="true" className="size-4" />}{r.attending ? "Sẽ đến" : "Báo bận"}</span>
        </DetailRow>
        {r.attending && <DetailRow color="blue" icon={<Users />} label="Số người">{r.partySize}</DetailRow>}
        <DetailRow color="rose" icon={<HouseHeart />} label="Khách của">{eventHosts[r.side]}</DetailRow>
        {r.attending && <DetailRow color="plum" icon={<CalendarHeart />} label="Tham dự">{attended || "Lễ đã bị xoá khỏi thiệp"}</DetailRow>}
        <DetailRow color="gray" icon={<Clock />} label="Gửi lúc">{formatDateTime(r.createdAt)}</DetailRow>
        {r.updatedAt !== r.createdAt && <DetailRow color="gray" icon={<Clock />} label="Sửa lúc">{formatDateTime(r.updatedAt)}</DetailRow>}
      </GroupedList>
      {r.note && (
        <GroupedList>
          <li><GroupedRow icon={<IconTile color="gold"><NotebookPen /></IconTile>}><p className="min-w-0 whitespace-pre-line wrap-anywhere"><span className="block text-sm text-muted-foreground">Ghi chú</span>{r.note}</p></GroupedRow></li>
        </GroupedList>
      )}
      {guests.length > 0 && <MatchGuest weddingId={weddingId} response={r} waiting={waiting} onReload={onReload} />}
      <GroupedList>
        <li><button type="button" onClick={() => onDelete(r)} className={`${rowAction} flex min-h-14 items-center justify-center gap-2 text-destructive`}><Trash2 aria-hidden="true" className="size-5" />Xoá câu trả lời</button></li>
      </GroupedList>
    </BottomSheet>
  );
}
