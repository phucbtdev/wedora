"use client";

import type { WeddingContent } from "@/lib/wedding";
import { findTemplate } from "@/templates";
import type { CatalogItem } from "@/templates/catalog";
import { CoverScale } from "@/templates/cover-scale";
import { withTemplate } from "./draft";
import { updateDraft } from "./draft-store";

export function TemplatePicker({ catalog, templateId, content }: { catalog: CatalogItem[]; templateId: string; content: WeddingContent }) {
  // Mẫu vừa bị ẩn mà bản nháp đang dùng thì vẫn hiện, để không có lựa chọn nào biến mất dưới tay người dùng.
  const choices = catalog.filter((t) => t.visible || t.id === templateId).map((t) => ({ ...t, Cover: findTemplate(t.id).Cover }));
  return (
    <fieldset className="mt-4 min-w-0 rounded-3xl bg-background p-4">
      <legend className="float-left mb-3 w-full font-medium">Mẫu thiệp <span className="text-sm font-normal text-muted-foreground">(đổi mẫu vẫn giữ nội dung)</span></legend>
      <div className="clear-both flex justify-between gap-2 sm:justify-start sm:gap-5">
        {choices.map((t) => (
          <label key={t.id} className="relative group w-[100px] min-w-0 cursor-pointer">
            <input type="radio" name="template" className="sr-only" checked={t.id === templateId} onChange={() => updateDraft((d) => withTemplate(d, t.id))} />
            <span aria-hidden="true" className="block w-fit max-w-full overflow-hidden rounded-2xl border-3 border-transparent p-0.5 group-has-checked:border-primary group-has-focus-visible:outline-3 group-has-focus-visible:outline-offset-2 group-has-focus-visible:outline-ring">
              <span className="block overflow-hidden rounded-xl"><CoverScale width={76}><t.Cover content={content} /></CoverScale></span>
            </span>
            <span className="mt-1 block font-medium group-has-checked:font-semibold group-has-checked:text-primary">{t.name}</span>
            <span className="block text-sm text-muted-foreground">{t.free ? "Miễn phí" : "Trả phí"}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
