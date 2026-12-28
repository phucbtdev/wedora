import type { ReactNode } from "react";

export const COVER_WIDTH = 390;
export const COVER_HEIGHT = 700;

/** Thu nhỏ nguyên vẹn bìa thiệp 390×700 về bề rộng cần dùng, để bản xem trước giống hệt thiệp thật. */
export function CoverScale({ width, children }: { width: number; children: ReactNode }) {
  const scale = width / COVER_WIDTH;
  return (
    <div className="shrink-0 overflow-hidden" style={{ width, height: Math.round(COVER_HEIGHT * scale) }}>
      <div className="origin-top-left" style={{ width: COVER_WIDTH, height: COVER_HEIGHT, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}
