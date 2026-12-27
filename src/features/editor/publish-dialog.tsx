"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Draft } from "./draft";
import type { EditorSection, Issue } from "./issues";
import { PublishPanel } from "./publish-panel";

type Props = { draft: Draft; issues: Issue[]; onGoTo: (section: EditorSection) => void };

export function PublishDialog({ draft, issues, onGoTo }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const label = draft.published ? "Cập nhật thiệp" : "Xuất bản thiệp";

  function show() {
    dialog.current?.showModal();
    setOpen(true);
  }

  useEffect(() => {
    // Vừa đăng nhập xong: mở lại đúng bước đang làm dở.
    if (!new URLSearchParams(window.location.search).has("xuat-ban")) return;
    window.history.replaceState(null, "", window.location.pathname);
    dialog.current?.showModal();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL chỉ đọc được sau khi trang đã chạy ở trình duyệt
    setOpen(true);
  }, []);

  return (
    <>
      <Button onClick={show}>{label}</Button>
      <dialog ref={dialog} aria-labelledby="publish-title" onClose={() => setOpen(false)} className="m-auto max-h-[calc(100dvh-32px)] w-[min(540px,calc(100%-32px))] overflow-y-auto rounded-xl p-6 text-foreground shadow-xl backdrop:bg-foreground/50">
        <h2 id="publish-title" className="text-xl font-semibold">{label}</h2>
        {open && (
          <PublishPanel
            draft={draft}
            issues={issues}
            onGoTo={(section) => {
              dialog.current?.close();
              onGoTo(section);
            }}
          />
        )}
        <Button variant="outline" className="mt-6" onClick={() => dialog.current?.close()}>Đóng</Button>
      </dialog>
    </>
  );
}
