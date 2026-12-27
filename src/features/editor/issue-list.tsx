import type { EditorSection, Issue } from "./issues";

export function IssueList({ issues, onGoTo }: { issues: Issue[]; onGoTo: (section: EditorSection) => void }) {
  return (
    <ul className="divide-y divide-border border-y border-border">
      {issues.map((i, n) => (
        <li key={n} className="flex items-center justify-between gap-4 py-1">
          <span className="min-w-0 wrap-break-word">
            {i.required && <strong className="font-semibold text-destructive">Bắt buộc: </strong>}
            {i.text}
          </span>
          <button type="button" className="min-h-11 shrink-0 px-2 font-medium text-primary underline underline-offset-4" onClick={() => onGoTo(i.section)}>Sửa</button>
        </li>
      ))}
    </ul>
  );
}
