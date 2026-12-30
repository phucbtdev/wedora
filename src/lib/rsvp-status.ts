import type { WeddingContent } from "./wedding";

export const lastEventDate = (c: Pick<WeddingContent, "date" | "events">) => [c.date, ...c.events.map((e) => e.date)].sort().at(-1) ?? "";

/** "off": không hiện trên thiệp. "closed": báo cho khách biết đã hết hạn. */
export function rsvpStatus(c: Pick<WeddingContent, "date" | "events" | "hidden" | "rsvp">, today: string): "open" | "closed" | "off" {
  if (c.hidden.includes("rsvp") || c.events.length === 0 || today > lastEventDate(c)) return "off";
  return c.rsvp.deadline && today > c.rsvp.deadline ? "closed" : "open";
}
