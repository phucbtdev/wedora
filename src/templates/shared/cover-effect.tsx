import type { CSSProperties } from "react";

/** confetti: giấy vàng rơi. glow: đốm sáng bay lên. petals: cánh hoa và lá rơi. bubbles: bọt nước nổi lên. */
export type CoverEffectStyle = { kind: "confetti" | "glow" | "petals" | "bubbles"; colors: string[] };

const shapes = {
  confetti: "h-3 w-1.5 bg-current",
  glow: "size-2 rounded-full bg-current shadow-[0_0_10px_3px_currentColor]",
  petals: "h-3.5 w-2.5 rounded-[100%_0_100%_0] bg-current",
  bubbles: "size-3 rounded-full border-2 border-current",
};

const rising = (kind: CoverEffectStyle["kind"]) => kind === "glow" || kind === "bubbles";

/** Hiệu ứng trên bìa, chỉ bằng CSS nên khách không phải tải thêm JavaScript. Chạy vài lượt rồi dừng. */
export function CoverEffect({ kind, colors }: CoverEffectStyle) {
  return (
    <div aria-hidden="true" data-cover-effect={kind} className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
      {Array.from({ length: 16 }, (_, i) => {
        // Vị trí tính theo số thứ tự, không ngẫu nhiên, để máy chủ và trình duyệt vẽ giống nhau.
        const duration = 7 + ((i * 5) % 6);
        const style = { left: `${(i * 37 + 5) % 100}%`, color: colors[i % colors.length], animationDuration: `${duration}s`, animationDelay: `${((i * 13) % 16) * 0.45}s`, "--sway": `${((i * 29) % 60) - 30}px` } as CSSProperties;
        return (
          <span key={i} className={`absolute inset-y-0 opacity-0 ${rising(kind) ? "animate-cover-rise" : "animate-cover-fall"}`} style={style}>
            <span className={`block ${shapes[kind]} ${rising(kind) ? "" : "animate-cover-spin"}`} style={{ animationDuration: `${2 + (i % 3)}s` }} />
          </span>
        );
      })}
    </div>
  );
}
