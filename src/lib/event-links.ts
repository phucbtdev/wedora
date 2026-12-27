import type { WeddingEvent } from "./wedding";

const place = (e: WeddingEvent) => [e.venue, e.address].map((s) => s.trim()).filter(Boolean).join(", ");

export function directionsUrl(e: WeddingEvent) {
  return e.address.trim() ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place(e))}` : null;
}

const escapeIcs = (s: string) => s.replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");
const utcStamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");

/** Nội dung file lịch .ics. Giờ nhập là giờ Việt Nam; thiệp không có giờ kết thúc nên tạm tính ba tiếng. */
export function calendarFile(e: WeddingEvent, couple: string) {
  if (!e.date || !e.time) return null;
  const start = new Date(`${e.date}T${e.time}:00+07:00`);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedora//VI", "BEGIN:VEVENT",
    `UID:${e.id}-${utcStamp(start)}@wedora`, `DTSTAMP:${utcStamp(start)}`, `DTSTART:${utcStamp(start)}`, `DTEND:${utcStamp(end)}`,
    `SUMMARY:${escapeIcs(`${e.name}: ${couple}`)}`, `LOCATION:${escapeIcs(place(e))}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}
