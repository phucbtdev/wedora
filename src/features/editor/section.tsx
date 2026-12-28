"use client";

import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { IconTile } from "@/components/ui/grouped-list";
import { SwitchRow } from "@/components/ui/switch";
import type { SectionKey, WeddingContent } from "@/lib/wedding";
import type { EditorSection, Issue } from "./issues";
import { setContent } from "./use-content";

type Props = {
  id: EditorSection;
  title: string;
  icon: ReactNode;
  color: ComponentProps<typeof IconTile>["color"];
  /** Tình trạng khi không có gì cần sửa */
  summary: string;
  issues: Issue[];
  hidden?: WeddingContent["hidden"];
  open?: boolean;
  children: ReactNode;
};

const optional = (id: EditorSection): id is SectionKey => id !== "mood" && id !== "cover" && id !== "couple" && id !== "events" && id !== "invitation";

/** Khối trắng gom vài phần gần nhau, như trang Cài đặt của iOS. */
export const SectionGroup = ({ children }: { children: ReactNode }) => <div className="mt-5 overflow-clip rounded-3xl bg-background">{children}</div>;

export function Section({ id, title, icon, color, summary, issues, hidden = [], open, children }: Props) {
  const count = issues.filter((i) => i.section === id).length;
  const isHidden = optional(id) && hidden.includes(id);
  return (
    <details id={`phan-${id}`} open={open} className="group/section scroll-mt-44 lg:scroll-mt-20">
      <summary className="flex list-none items-center gap-3 pl-4 -outline-offset-3 hover:bg-muted [&::-webkit-details-marker]:hidden">
        <IconTile color={color}>{icon}</IconTile>
        <span className="flex min-h-15 min-w-0 flex-1 items-center justify-between gap-3 border-t border-border py-2 pr-4 group-first/section:border-t-transparent">
          <h2 className="font-medium">{title}</h2>
          <span className="flex items-center gap-1.5 text-right text-sm text-muted-foreground">
            {isHidden ? "Đang ẩn" : count > 0 ? <span className="font-medium text-warning">Cần xem lại</span> : summary}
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
