"use client";

import { useSyncExternalStore } from "react";

// Tên khách tự ghi khi mở link chung. Chỉ nằm trên máy của khách, để thiệp gọi đúng tên và điền sẵn khi trả lời.
// Màn mở thiệp ghi vào đây bằng đoạn mã riêng (`templates/shared/opening-script.ts`), nên khoá và tên sự kiện phải khớp.
const CHANGED = "wedora-ten-khach";
export const guestNameKey = (weddingId: string) => `wedora-ten-khach-${weddingId}`;

function read(weddingId: string | undefined) {
  if (!weddingId) return "";
  try {
    return (localStorage.getItem(guestNameKey(weddingId)) ?? "").trim().slice(0, 80);
  } catch {
    // Trình duyệt chặn lưu trữ: dùng tên vừa ghi ở màn mở, nhớ đến khi đóng trang.
    return document.querySelector<HTMLElement>("[data-opening]")?.dataset.guestName ?? "";
  }
}

export function saveGuestName(weddingId: string, name: string) {
  try {
    localStorage.setItem(guestNameKey(weddingId), name);
  } catch {
    // Không nhớ được thì lần sau khách ghi lại, câu trả lời không bị ảnh hưởng.
  }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(listener: () => void) {
  window.addEventListener(CHANGED, listener);
  return () => window.removeEventListener(CHANGED, listener);
}

/** Trống khi khách chưa ghi tên, hoặc không có mã đám cưới (link riêng, xem thử). */
export const useGuestName = (weddingId: string | undefined) => useSyncExternalStore(subscribe, () => read(weddingId), () => "");
