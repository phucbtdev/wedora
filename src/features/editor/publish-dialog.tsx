"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Draft } from "./draft";
import type { EditorSection, Issue } from "./issues";
import type { PublishPanel } from "./publish-panel";

type Props = { draft: Draft; issues: Issue[]; onGoTo: (section: EditorSection) => void };

export function PublishDialog({ draft, issues, onGoTo }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [Panel, setPanel] = useState<typeof PublishPanel | "loading" | "error">("loading");
  const label = draft.published ? "Cập nhật thiệp" : "Xuất bản thiệp";

  // Phần xuất bản chỉ tải khi cần. Bản mới vừa lên mạng thì file cũ có thể không còn, nên phải báo được lỗi.
  const load = () => import("./publish-panel").then((m) => setPanel(() => m.PublishPanel), () => setPanel("error"));

  function show() {
    dialog.current?.showModal();
    setOpen(true);
    void load();
  }

  useEffect(() => {
    // Vừa đăng nhập xong: mở lại đúng bước đang làm dở.
    if (!new URLSearchParams(window.location.search).has("xuat-ban")) return;
    window.history.replaceState(null, "", window.location.pathname);
    dialog.current?.showModal();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL chỉ đọc được sau khi trang đã chạy ở trình duyệt
    setOpen(true);
    void load();
  }, []);

  return (
    <>
      <Button onClick={show}>{label}</Button>
      <dialog ref={dialog} aria-labelledby="publish-title" onClose={() => setOpen(false)} className="m-auto max-h-[calc(100dvh-32px)] w-[min(540px,calc(100%-32px))] overflow-y-auto rounded-xl p-6 text-foreground shadow-xl backdrop:bg-foreground/50">
        <h2 id="publish-title" className="text-xl font-semibold">{label}</h2>
        {open && Panel === "loading" && <p role="status" className="mt-4">Đang mở phần xuất bản…</p>}
        {open && Panel === "error" && <p role="alert" className="mt-4">Chưa mở được phần xuất bản. Hãy kiểm tra mạng rồi tải lại trang; bản nháp đã lưu vẫn còn.</p>}
        {open && typeof Panel === "function" && (
          <Panel
            draft={draft}
            issues={issues}
            onClose={() => dialog.current?.close()}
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
