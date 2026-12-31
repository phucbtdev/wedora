"use client";

import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { IconTile } from "@/components/ui/grouped-list";
import { SwitchRow } from "@/components/ui/switch";
import type { SectionKey, WeddingContent } from "@/lib/wedding";
import type { EditorSection, Issue } from "./issues";
import { sectionTitles } from "./progress-card";
import { setContent } from "./use-content";

type Props = {
  id: EditorSection;
  icon: ReactNode;
  /** Tình trạng khi không có gì cần sửa */
  summary: string;
  issues: Issue[];
  hidden?: WeddingContent["hidden"];
  open?: boolean;
  onOpen: (id: EditorSection) => void;
  children: ReactNode;
};

const optional = (id: EditorSection): id is SectionKey => id !== "mood" && id !== "cover" && id !== "couple" && id !== "events" && id !== "invitation";

/** Khối trắng gom vài phần gần nhau, như trang Cài đặt của iOS. */
export const SectionGroup = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-6">
    <h2 className="mb-2 pl-4 text-sm font-medium text-muted-foreground">{title}</h2>
    <div className="overflow-clip rounded-3xl bg-background">{children}</div>
  </section>
);

export function Section({ id, icon, summary, issues, hidden = [], open, onOpen, children }: Props) {
  const own = issues.filter((i) => i.section === id);
  const isHidden = optional(id) && hidden.includes(id);
  return (
    <details id={`phan-${id}`} open={open} onToggle={(e) => e.currentTarget.open && onOpen(id)} className="group/section scroll-mt-32 lg:scroll-mt-20">
      <summary className="flex list-none items-center gap-3 pl-4 -outline-offset-3 hover:bg-muted [&::-webkit-details-marker]:hidden">
        <IconTile color="soft">{icon}</IconTile>
        <span className="flex min-h-15 min-w-0 flex-1 items-center justify-between gap-3 border-t border-border py-2 pr-4 group-first/section:border-t-transparent">
          <h3 className="font-medium">{sectionTitles[id]}</h3>
          <span className="flex items-center gap-1.5 text-right text-sm text-muted-foreground">
            {isHidden ? "Đang ẩn" : own.some((i) => i.required) ? <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 font-medium text-destructive">Bắt buộc</span> : own.length > 0 ? <span className="rounded-full bg-warning/10 px-2.5 py-0.5 font-medium text-warning">Xem lại</span> : summary}
            <ChevronDown aria-hidden="true" className="size-5 shrink-0 transition-transform group-open/section:rotate-180 motion-reduce:transition-none" />
          </span>
        </span>
      </summary>
      <div className="flex flex-col gap-4 px-4 pt-2 pb-6">
        {optional(id) && (
          <SwitchRow
            checked={!isHidden}
            onChange={(e) => {
              const show = e.target.checked;
              setContent((c) => ({ ...c, hidden: show ? c.hidden.filter((k) => k !== id) : [...c.hidden, id] }));
            }}
          >
            Hiện phần này trên thiệp
          </SwitchRow>
        )}
        {children}
      </div>
    </details>
  );
}
