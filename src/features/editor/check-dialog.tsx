"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import type { EditorSection, Issue } from "./issues";

/** Danh sách chỗ cần xem lại. Khi có xuất bản, đây là bước kiểm tra cuối trước khi thiệp lên mạng. */
export function CheckDialog({ issues, onGoTo }: { issues: Issue[]; onGoTo: (section: EditorSection) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <Button onClick={() => dialog.current?.showModal()}>Kiểm tra thiệp</Button>
      <dialog ref={dialog} aria-labelledby="check-title" className="m-auto w-[min(520px,calc(100%-32px))] rounded-xl p-6 text-foreground shadow-xl backdrop:bg-foreground/50">
        <h2 id="check-title" className="text-xl font-semibold">{issues.length > 0 ? `Còn ${issues.length} chỗ cần xem lại` : "Thông tin đã đủ"}</h2>
        {issues.length > 0 && (
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {issues.map((i, n) => (
              <li key={n} className="flex items-center justify-between gap-4 py-1">
                <span className="min-w-0 wrap-break-word">{i.text}</span>
                <button
                  type="button"
                  className="min-h-11 shrink-0 px-2 font-medium text-primary underline underline-offset-4"
                  onClick={() => {
                    dialog.current?.close();
                    onGoTo(i.section);
                  }}
                >
                  Sửa
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-muted-foreground">Wedora chưa mở phần xuất bản, nên chưa gửi link thiệp cho khách được. Bản nháp được lưu trên trình duyệt này.</p>
        <Button variant="outline" className="mt-5" onClick={() => dialog.current?.close()}>Đóng</Button>
      </dialog>
    </>
  );
}
