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
