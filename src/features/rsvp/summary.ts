import { eventHosts, type WeddingEvent } from "@/lib/wedding-view";
import type { RsvpResponse } from "./schema";

export type EventTotal = { id: string; name: string; groom: number; bride: number; total: number };

/** Số người đến từng lễ, tách theo bên. Chỉ tính những lễ còn trên thiệp. */
export function eventTotals(events: Pick<WeddingEvent, "id" | "name">[], responses: RsvpResponse[]): EventTotal[] {
  return events.map(({ id, name }) => {
    const sum = (side: "groom" | "bride") =>
      responses.filter((r) => r.attending && r.side === side && r.eventIds.includes(id)).reduce((n, r) => n + r.partySize, 0);
    const groom = sum("groom"), bride = sum("bride");
    return { id, name, groom, bride, total: groom + bride };
  });
}

/** Khách tự nhập nội dung, nên phải chặn ô bắt đầu bằng ký tự mà Excel hiểu là công thức. */
const cell = (value: string | number) => {
  const text = String(value);
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
};

export function toCsv(events: Pick<WeddingEvent, "id" | "name">[], responses: RsvpResponse[]) {
  const header = ["Tên khách", "Khách của", "Trả lời", "Số người", ...events.map((e) => e.name), "Ghi chú"];
  const rows = responses.map((r) => [
    r.guestName, eventHosts[r.side], r.attending ? "Sẽ đến" : "Không đến", r.attending ? r.partySize : 0,
    ...events.map((e) => (r.attending && r.eventIds.includes(e.id) ? r.partySize : 0)), r.note,
  ]);
  // Dấu BOM để Excel đọc đúng tiếng Việt.
  return `\uFEFF${[header, ...rows].map((row) => row.map(cell).join(",")).join("\r\n")}`;
}
