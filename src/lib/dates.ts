import { canChi, toLunar } from "./lunar";

const WEEKDAYS = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];

/** Đọc "YYYY-MM-DD". Trả về null khi không hợp lệ hoặc ngoài khoảng thuật toán âm lịch đáng tin. */
function parseDate(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const y = Number(match[1]), m = Number(match[2]), d = Number(match[3]);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (y < 1900 || y > 2199 || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  return { d, m, y, weekday: WEEKDAYS[date.getUTCDay()]! };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** 17.10.2027 */
export function shortDate(iso: string) {
  const p = parseDate(iso);
  return p ? `${pad(p.d)}.${pad(p.m)}.${p.y}` : "";
}

/** Chủ nhật, 17.10.2027 */
export function fullDate(iso: string) {
  const p = parseDate(iso);
  return p ? `${p.weekday}, ${shortDate(iso)}` : "";
}

/** Ngày 18 tháng 9 âm lịch */
export function shortLunarDate(iso: string) {
  const p = parseDate(iso);
  if (!p) return "";
  const l = toLunar(p.d, p.m, p.y);
  return `Ngày ${l.day} tháng ${l.month}${l.leap ? " nhuận" : ""} âm lịch`;
}

/** Ngày 18 tháng 9 năm Đinh Mùi */
export function lunarDate(iso: string) {
  const p = parseDate(iso);
  if (!p) return "";
  const l = toLunar(p.d, p.m, p.y);
  return `Ngày ${l.day} tháng ${l.month}${l.leap ? " nhuận" : ""} năm ${canChi(l.year)}`;
}

/** Ngày hôm nay ở Việt Nam, dạng YYYY-MM-DD. */
export const todayInVietnam = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(now);

/** 17/10/2027, 14:05 theo giờ Việt Nam, dùng trong khu quản lý. */
export function formatDateTime(iso: string) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  return parts.format(new Date(iso));
}

/** Số ngày từ `today` đến `iso`; âm khi đã qua, null khi ngày không hợp lệ. */
export function daysUntil(today: string, iso: string) {
  const from = parseDate(today), to = parseDate(iso);
  return from && to ? Math.round((Date.UTC(to.y, to.m - 1, to.d) - Date.UTC(from.y, from.m - 1, from.d)) / 86_400_000) : null;
}
