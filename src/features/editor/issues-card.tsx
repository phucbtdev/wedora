import { ChevronDown, CircleAlert } from "lucide-react";
import { IssueList } from "./issue-list";
import type { EditorSection, Issue } from "./issues";

/** Lời nhắc trong hộp xuất bản. Chỗ bắt buộc sửa thì mở sẵn; còn lại gập gọn để không đẩy nút xuất bản ra khỏi màn hình. */
export function IssuesCard({ issues, onGoTo }: { issues: Issue[]; onGoTo: (section: EditorSection) => void }) {
  if (issues.length === 0) return null;
  const required = issues.some((i) => i.required);
  return (
    <details open={required} className="group rounded-3xl bg-background">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-3xl px-4 py-2 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-xl ${required ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning"}`}><CircleAlert className="size-5" /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{required ? "Cần sửa trước khi xuất bản" : `Còn ${issues.length} chỗ nên xem lại`}</span>
          {!required && <span className="block text-sm text-muted-foreground">Nên sửa trước khi gửi cho khách</span>}
        </span>
        <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="px-5 pb-3"><IssueList issues={issues.toSorted((a, b) => Number(b.required) - Number(a.required))} onGoTo={onGoTo} /></div>
    </details>
  );
}
