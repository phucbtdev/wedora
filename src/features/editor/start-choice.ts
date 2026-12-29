import type { StartChoice } from "./draft";

// Dùng sessionStorage thay vì tham số URL, để tên người dùng không nằm trong log máy chủ.
const KEY = "wedora-start";

export function saveStartChoice(choice: StartChoice) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(choice));
  } catch {
    // Trình duyệt chặn lưu trữ: trình sửa vẫn mở bình thường với nội dung mẫu.
  }
}

export function takeStartChoice(): StartChoice {
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (typeof value !== "object" || value === null) return {};
    const text = (key: string) => {
      const v = (value as Record<string, unknown>)[key];
      return typeof v === "string" ? v : undefined;
    };
    return { groom: text("groom"), bride: text("bride"), templateId: text("templateId"), fresh: (value as Record<string, unknown>).fresh === true };
  } catch {
    return {};
  }
}
