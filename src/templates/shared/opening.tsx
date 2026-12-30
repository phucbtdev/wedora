"use client";

import type { ReactNode } from "react";
import { fitText } from "../fit-text";
import { bindOpening } from "./opening-script";
import type { TemplateTheme } from "./theme";

type Props = {
  names: string[];
  /** Tên khách của link riêng */
  guest?: string;
  theme: TemplateTheme;
  hasMusic: boolean;
  /** Tranh của mẫu: cánh cửa, phong bì hoặc cành lá */
  children: ReactNode;
};

/** Màn che thiệp cho đến khi khách bấm mở. Cách hiện, ẩn và chuyển động nằm ở `templates/opening.css`. */
export function Opening({ names, guest, theme, hasMusic, children }: Props) {
  return (
    <div ref={(el) => { if (el) bindOpening(el); }} data-opening="" suppressHydrationWarning className="fixed inset-0 z-[15] overflow-hidden perspective-[1600px]">
      <div aria-hidden="true">{children}</div>
      <div className={`opening-text absolute inset-0 overflow-y-auto overscroll-contain px-6 pb-8 text-center ${theme.opening.text}`}>
        {guest ? (
          <>
            <p className="text-lg">Trân trọng kính mời</p>
            {/* Tên khách dài tới 80 ký tự, nên không dùng phông của mẫu để màn mở không bị đẩy quá dài. */}
            <p className="mx-auto max-w-[312px] text-xl font-semibold wrap-break-word">{guest}</p>
            <p className="mt-2 text-base">đến dự lễ cưới của</p>
          </>
        ) : (
          <p className="text-lg">Trân trọng kính mời bạn</p>
        )}
        <p className={`mx-auto mt-2 max-w-[312px] leading-[1.16] wrap-break-word ${theme.heading}`} style={{ fontSize: fitText(names, 40, 300) }}>
          {names.map((n, i) => <span key={i} className="block">{n}</span>)}
        </p>
        <button type="button" className={`mt-6 min-h-14 rounded-full px-9 text-lg font-semibold shadow-lg ${theme.opening.button}`}>Mở thiệp</button>
        {hasMusic && <p className="mt-3 text-base">Thiệp có nhạc nền</p>}
      </div>
      <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `(${bindOpening.toString()})(document.currentScript.parentElement)` }} />
    </div>
  );
}
