import { CalendarHeart, Check, Clock, HouseHeart, MessageCircleHeart, NotebookPen, Trash2, Users, X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { GroupedList, GroupedRow, IconTile, rowAction } from "@/components/ui/grouped-list";
import { formatDateTime } from "@/lib/dates";
import { eventHosts } from "@/lib/wedding-view";
import type { RsvpResponse } from "./schema";

type Props = { response: RsvpResponse | null; open: boolean; events: { id: string; name: string }[]; onClose: () => void; onClosed: () => void; onDelete: (r: RsvpResponse) => void };

export function ResponseSheet({ response: r, open, events, onClose, onClosed, onDelete }: Props) {
  if (!r) return null;
  const attended = events.filter((e) => r.eventIds.includes(e.id)).map((e) => e.name).join(", ");
  return (
    <BottomSheet open={open} onClose={onClose} onClosed={onClosed} title={r.guestName}>
      <GroupedList>
        <Detail color={r.attending ? "green" : "gray"} icon={<MessageCircleHeart />} label="Trả lời">
          <span className={`inline-flex items-center gap-1 font-medium ${r.attending ? "text-success" : ""}`}>{r.attending ? <Check aria-hidden="true" className="size-4" /> : <X aria-hidden="true" className="size-4" />}{r.attending ? "Sẽ đến" : "Báo bận"}</span>
        </Detail>
        {r.attending && <Detail color="blue" icon={<Users />} label="Số người">{r.partySize}</Detail>}
        <Detail color="rose" icon={<HouseHeart />} label="Khách của">{eventHosts[r.side]}</Detail>
        {r.attending && <Detail color="plum" icon={<CalendarHeart />} label="Tham dự">{attended || "Lễ đã bị xoá khỏi thiệp"}</Detail>}
        <Detail color="gray" icon={<Clock />} label="Gửi lúc">{formatDateTime(r.createdAt)}</Detail>
        {r.updatedAt !== r.createdAt && <Detail color="gray" icon={<Clock />} label="Sửa lúc">{formatDateTime(r.updatedAt)}</Detail>}
      </GroupedList>
      {r.note && (
        <GroupedList>
          <li><GroupedRow icon={<IconTile color="gold"><NotebookPen /></IconTile>}><p className="min-w-0 whitespace-pre-line wrap-anywhere"><span className="block text-sm text-muted-foreground">Ghi chú</span>{r.note}</p></GroupedRow></li>
        </GroupedList>
      )}
      <GroupedList>
        <li><button type="button" onClick={() => onDelete(r)} className={`${rowAction} flex min-h-14 items-center justify-center gap-2 text-destructive`}><Trash2 aria-hidden="true" className="size-5" />Xoá câu trả lời</button></li>
      </GroupedList>
    </BottomSheet>
  );
}

const Detail = ({ color, icon, label, children }: { color: ComponentProps<typeof IconTile>["color"]; icon: ReactNode; label: string; children: ReactNode }) => (
  <li><GroupedRow icon={<IconTile color={color}>{icon}</IconTile>}><span className="shrink-0">{label}</span><span className="ml-auto min-w-0 text-right text-muted-foreground wrap-anywhere">{children}</span></GroupedRow></li>
);
