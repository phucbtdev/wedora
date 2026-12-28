"use client";

import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import type { SectionKey, WeddingContent } from "@/lib/wedding";
import type { EditorSection, Issue } from "./issues";
import { setContent } from "./use-content";

type Props = {
  id: EditorSection;
  title: string;
  /** Tình trạng khi không có gì cần sửa */
  summary: string;
  issues: Issue[];
  hidden?: WeddingContent["hidden"];
  open?: boolean;
  children: ReactNode;
};

const optional = (id: EditorSection): id is SectionKey => id !== "mood" && id !== "cover" && id !== "couple" && id !== "events" && id !== "invitation";

export function Section({ id, title, summary, issues, hidden = [], open, children }: Props) {
  const count = issues.filter((i) => i.section === id).length;
  const isHidden = optional(id) && hidden.includes(id);
  return (
    <details id={`phan-${id}`} open={open} className="group scroll-mt-36 border-b border-border">
      <summary className="flex min-h-16 list-none items-center justify-between gap-3 py-3 [&::-webkit-details-marker]:hidden">
        <h2 className="text-xl font-semibold">{title}</h2>
        <span className="flex items-center gap-2 text-right text-sm text-muted-foreground">
          {isHidden ? "Đang ẩn" : count > 0 ? <span className="font-medium text-warning">Cần xem lại</span> : summary}
          <ChevronDown aria-hidden="true" className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
        </span>
      </summary>
      <div className="flex flex-col gap-4 pt-1 pb-6">
        {optional(id) && (
          <label className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              className="size-5 accent-primary"
              checked={!isHidden}
              onChange={(e) => {
                const show = e.target.checked;
                setContent((c) => ({ ...c, hidden: show ? c.hidden.filter((k) => k !== id) : [...c.hidden, id] }));
              }}
            />
            Hiện phần này trên thiệp
          </label>
        )}
        {children}
      </div>
    </details>
  );
}
