import type { CSSProperties, ReactNode } from "react";

export const COVER_WIDTH = 390;
export const COVER_HEIGHT = 700;

/**
 * Thu nhỏ nguyên vẹn bìa thiệp 390×700 về bề rộng cần dùng, để bản xem trước giống hệt thiệp thật.
 * Không truyền `width` thì dùng biến `--cover-w` (số px, không kèm đơn vị) để đổi cỡ theo màn hình.
 */
export function CoverScale({ width, className = "", children }: { width?: number; className?: string; children: ReactNode }) {
  return (
    // Bớt nửa px chiều cao để không lộ vệt nền ở mép dưới khi phép chia bị lẻ.
    <div className={`shrink-0 overflow-hidden ${className}`} style={{ ...(width && { "--cover-w": width }), width: "calc(var(--cover-w) * 1px)", height: `calc(var(--cover-w) * ${COVER_HEIGHT / COVER_WIDTH} * 1px - 0.5px)` } as CSSProperties}>
      <div className="origin-top-left" style={{ width: COVER_WIDTH, height: COVER_HEIGHT, transform: `scale(calc(var(--cover-w) / ${COVER_WIDTH}))` }}>
        {children}
      </div>
    </div>
  );
}
