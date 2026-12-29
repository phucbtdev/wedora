"use client";

import { useLinkStatus } from "next/link";
import { useEffect, useState } from "react";
import { LogoMark } from "./logo";

/** Tải nhanh hơn mức này thì không hiện logo, để màn hình không nháy. Khớp với `--animate-loader-in`. */
const DELAY = 500;
let visibleFrom = Infinity;
let endedAt = -Infinity;

// Nền đặc, vì logo hay nằm đè lên chữ của trang bên dưới.
const Badge = () => (
  <span className="flex flex-col items-center gap-3 rounded-4xl px-8 py-6 glass [--glass:var(--background)]">
    <LogoMark className="h-12 w-17 text-primary" running />
    <span className="font-medium text-foreground">Đang tải…</span>
  </span>
);

/** Chỗ này chờ xong lại tới chỗ khác chờ tiếp: logo đang hiện thì giữ luôn, không tắt đi rồi bật lại. Trả về lớp hiệu ứng lúc hiện. */
function useAppear() {
  const [continued] = useState(() => Date.now() >= visibleFrom || Date.now() - endedAt < DELAY);
  useEffect(() => {
    const from = Date.now() + (continued ? 0 : DELAY);
    visibleFrom = from;
    return () => {
      if (Date.now() >= from) endedAt = Date.now();
      if (visibleFrom === from) visibleFrom = Infinity;
    };
  }, [continued]);
  return continued ? "" : "animate-loader-in";
}

/** Logo chờ nằm giữa màn hình, đè lên khung chờ của trang. Chỉ để nhìn; nơi dùng tự có câu báo cho trình đọc màn hình. */
export function LogoLoader() {
  const appear = useAppear();
  return (
    <span aria-hidden="true" data-loader className={`pointer-events-none fixed inset-0 z-50 grid place-items-center ${appear}`}><Badge /></span>
  );
}

/** Đặt trong một `Link` tới trang không có `loading.tsx`, như trang thiệp và trình sửa. */
export const LinkLoader = () => (useLinkStatus().pending ? <TopLoader /> : null);

/** Dùng popover để nổi trên cả tấm trượt đang mở. */
function TopLoader() {
  const appear = useAppear();
  return (
    <span aria-hidden="true" data-loader popover="manual" ref={(el) => el?.showPopover?.()} className={`pointer-events-none fixed inset-0 m-auto size-fit overflow-visible border-0 bg-transparent p-0 ${appear}`}><Badge /></span>
  );
}

/** Dùng cho `loading.tsx`: hiện ngay khi bấm sang trang mà phần của trang chưa tải xong. */
export const PageLoading = () => (
  <main className="min-h-dvh bg-grouped">
    <p role="status" className="sr-only">Đang mở trang…</p>
    <LogoLoader />
  </main>
);
