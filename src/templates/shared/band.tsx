import type { ReactNode } from "react";
import type { Motif, TemplateTheme } from "./theme";

const mask = ({ svg, width, height }: Motif, repeat: string) => {
  const image = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${svg}</svg>`)}")`;
  const size = `${width}px ${height}px`;
  return { maskImage: image, WebkitMaskImage: image, maskSize: size, WebkitMaskSize: size, maskRepeat: repeat, WebkitMaskRepeat: repeat };
};

/** Mép trên của một dải, vẽ lấn lên phần đệm của dải trước. */
function Edge({ edge, color }: { edge: TemplateTheme["edge"]; color: string }) {
  const shape = { ...mask(edge, "repeat-x"), height: edge.height, right: edge.drift ? -edge.width : 0, ...(edge.centered && { maskPosition: "top center", WebkitMaskPosition: "top center" }) };
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-full -mb-px block overflow-hidden" style={{ height: edge.height + (edge.rim ?? 7) }}>
      <span className={`absolute top-0 left-0 ${edge.drift ? "edge-drift" : ""}`} style={{ ...shape, background: edge.trim, "--drift": `${-edge.width}px` } as object} />
      <span className={`absolute bottom-0 left-0 ${edge.drift ? "edge-drift [animation-duration:11s]" : ""}`} style={{ ...shape, background: color, "--drift": `${-edge.width}px` } as object} />
    </span>
  );
}

type Props = { /** Tên phần, để trình sửa cuộn tới đúng chỗ */ part?: string; theme: TemplateTheme; tone: "page" | "alt"; /** Dải trước khác màu thì vẽ đường nối */ joined: boolean; label?: string; className?: string; children: ReactNode };

/** Một phần của thiệp. Nội dung nằm trên lớp hiệu ứng (`cover-effect.tsx`), nền và họa tiết nằm dưới. */
export function Band({ part, theme, tone, joined, label, className = "px-6 pt-14 pb-16", children }: Props) {
  return (
    <section data-part={part} aria-label={label} className={`relative ${theme[tone]}`}>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ ...mask(theme.pattern, "repeat"), background: theme.pattern[tone] }} />
      {!joined && <Edge edge={theme.edge} color={theme.edge.fill[tone]} />}
      <div className={`relative z-[2] ${className}`}>{children}</div>
    </section>
  );
}
