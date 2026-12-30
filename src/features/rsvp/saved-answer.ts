import type { RsvpAnswer } from "./schema";

// Câu trả lời giữ trên máy của khách, để mở lại thiệp là thấy và sửa được mà không cần tài khoản.
// Không dùng Zod ở đây vì file này nằm trong trang thiệp, cần nhẹ.
const key = (weddingId: string) => `wedora-rsvp-${weddingId}`;
const listeners = new Set<() => void>();
/** Dùng khi trình duyệt chặn lưu trữ: vẫn nhớ được đến khi khách đóng trang. */
const memory = new Map<string, string>();

export function readRaw(weddingId: string): string | null {
  try {
    return localStorage.getItem(key(weddingId)) ?? memory.get(weddingId) ?? null;
  } catch {
    return memory.get(weddingId) ?? null;
  }
}

export function saveAnswer(weddingId: string, answer: RsvpAnswer) {
  const raw = JSON.stringify(answer);
  memory.set(weddingId, raw);
  try {
    localStorage.setItem(key(weddingId), raw);
  } catch {
    // Đã có bản trong bộ nhớ; câu trả lời cũng đã nằm trên máy chủ.
  }
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function parseAnswer(raw: string | null): RsvpAnswer | null {
  if (!raw) return null;
  try {
    const a = JSON.parse(raw) as Partial<RsvpAnswer> | null;
    const valid =
      a && typeof a.id === "string" && typeof a.guestName === "string" && (a.side === "groom" || a.side === "bride") &&
      typeof a.attending === "boolean" && Array.isArray(a.eventIds) && typeof a.partySize === "number" && typeof a.note === "string";
    return valid ? (a as RsvpAnswer) : null;
  } catch {
    return null;
  }
}
