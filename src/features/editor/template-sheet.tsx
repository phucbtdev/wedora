"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { planName } from "@/features/gallery/filters";
import type { WeddingContent } from "@/lib/wedding-view";
import { findTemplate } from "@/templates";
import type { CatalogItem } from "@/templates/catalog";
import { CoverScale } from "@/templates/cover-scale";
import { templateStyles, type TemplateStyle } from "@/templates/styles";

type Props = { open: boolean; choices: CatalogItem[]; current: string; content: WeddingContent; onChoose: (id: string) => void; onClose: () => void; onClosed: () => void };

/** Mọi mẫu với tên và ngày của hai bạn, lọc theo phong cách. Bấm một mẫu là đổi ngay; hoàn tác được nên không cần nút xác nhận. */
export function TemplateSheet({ open, choices, current, content, onChoose, onClose, onClosed }: Props) {
  const [style, setStyle] = useState<TemplateStyle | null>(null);
  const items = choices.map((t) => ({ ...t, ...findTemplate(t.id), free: t.free }));
  const filters = (Object.keys(templateStyles) as TemplateStyle[]).filter((s) => items.some((t) => t.style === s));
  return (
    <BottomSheet wide open={open} onClose={onClose} title="Chọn mẫu thiệp" onClosed={() => { setStyle(null); onClosed(); }}>
      <p className="px-1 text-sm text-muted-foreground">Nội dung và ảnh của bạn vẫn giữ nguyên.</p>
      <div role="group" aria-label="Phong cách" className="flex flex-wrap gap-2">
        {[null, ...filters].map((s) => (
          <button key={s ?? "all"} type="button" aria-pressed={style === s} onClick={() => setStyle(s)} className="min-h-11 rounded-full glass-control px-3.5 font-medium aria-pressed:bg-primary aria-pressed:font-semibold aria-pressed:text-primary-foreground">
            {s ? templateStyles[s] : "Tất cả"}
          </button>
        ))}
      </div>
      {/* Chiều cao tối thiểu giữ tấm không nhảy khi lọc còn ít mẫu. */}
      <ul aria-label="Các mẫu thiệp" className="grid min-h-[min(460px,55dvh)] grid-cols-3 content-start justify-items-center gap-x-2 gap-y-5 rounded-3xl bg-background px-3 py-4 [--cover-w:90] min-[390px]:[--cover-w:100] min-[412px]:[--cover-w:106] sm:grid-cols-4 sm:[--cover-w:132] md:grid-cols-6 md:[--cover-w:98] lg:[--cover-w:112]">
        {items.filter((t) => !style || t.style === style).map((t) => {
          const { Cover } = t;
          const selected = t.id === current;
          return (
            <li key={t.id}>
              <button type="button" aria-pressed={selected} aria-label={`${t.name}, ${planName(t)}`} onClick={() => onChoose(t.id)} className="group relative block rounded-2xl text-center">
                <span aria-hidden="true" className="block overflow-hidden rounded-2xl ring-offset-2 ring-offset-background transition-transform group-hover:-translate-y-1 group-aria-pressed:ring-3 group-aria-pressed:ring-primary motion-reduce:transition-none"><CoverScale><Cover content={content} /></CoverScale></span>
                {selected && <span aria-hidden="true" className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-primary text-primary-foreground ring-2 ring-background"><Check className="size-4" /></span>}
                <span className="mt-2 block leading-tight font-medium group-aria-pressed:font-semibold group-aria-pressed:text-primary">{t.name}</span>
                <span className="block text-sm text-muted-foreground">{t.free ? "Miễn phí" : "Trọn vẹn"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </BottomSheet>
  );
}
