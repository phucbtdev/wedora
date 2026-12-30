import { MAX_PARTY } from "@/features/rsvp/limits";
import { fold } from "@/lib/fold";
import type { GuestInput } from "./schema";

export type ParsedGuest = Omit<GuestInput, "id">;
export type ParsedList = { guests: ParsedGuest[]; errors: { line: number; message: string }[]; /** Số dòng đã có trong danh sách hoặc lặp lại */ repeated: number };

const HEADERS = new Set(["ten", "ten khach", "ho ten", "ho va ten", "khach moi"]);
const sides: Record<string, "groom" | "bride"> = { "nha trai": "groom", trai: "groom", "chu re": "groom", "nha gai": "bride", gai: "bride", "co dau": "bride" };
const DEFAULT_PARTY = 2;

const sameGuest = (g: Pick<GuestInput, "name" | "salutation" | "side">) => [g.name, g.salutation, g.side].join("\n").toLowerCase();

/**
 * Đọc danh sách dán từ Excel hoặc Zalo: mỗi dòng một khách, các cột cách nhau bằng dấu tab
 * theo thứ tự tên, cách gọi trên thiệp, nhà, số người, ghi chú. Chỉ có tên cũng được.
 */
export function parseGuests(text: string, side: "groom" | "bride", existing: Pick<GuestInput, "name" | "salutation" | "side">[]): ParsedList {
  const seen = new Set(existing.map(sameGuest));
  const result: ParsedList = { guests: [], errors: [], repeated: 0 };
  const rows = text.split(/\r\n|\r|\n/).map((row, i) => ({ line: i + 1, cells: row.split("\t").map((c) => c.trim().replace(/\s+/g, " ")) }));
  for (const { line, cells } of rows) {
    const [name = "", salutation = "", sideText = "", partyText = "", ...rest] = cells;
    const note = rest.filter(Boolean).join(", ");
    if (cells.every((c) => !c) || (result.guests.length === 0 && HEADERS.has(fold(name)))) continue;
    const error = (message: string) => result.errors.push({ line, message });
    const chosen = sideText ? sides[fold(sideText)] : side;
    const maxParty = partyText ? Number(partyText) : DEFAULT_PARTY;
    if (!name) error("Thiếu tên khách.");
    else if (name.length > 80 || salutation.length > 80) error("Tên hoặc cách gọi dài quá 80 ký tự.");
    // Cột này hiện trên thiệp, nên không để lọt số điện thoại vào.
    else if (/\d{6,}/.test(salutation.replace(/[\s.-]/g, ""))) error("Cột thứ hai là cách gọi trên thiệp, không phải số điện thoại.");
    else if (!chosen) error(`Cột thứ ba phải là “Nhà trai” hoặc “Nhà gái”, đang là “${sideText.slice(0, 30)}”.`);
    else if (!Number.isInteger(maxParty) || maxParty < 1 || maxParty > MAX_PARTY) error(`Cột thứ tư là số người, từ 1 đến ${MAX_PARTY}.`);
    else if (note.length > 300) error("Ghi chú dài quá 300 ký tự.");
    else {
      const guest = { name, salutation, side: chosen, maxParty, note };
      const key = sameGuest(guest);
      if (seen.has(key)) result.repeated += 1;
      else result.guests.push(guest);
      seen.add(key);
    }
  }
  return result;
}
