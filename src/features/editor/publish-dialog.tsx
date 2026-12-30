"use client";

import { useEffect, useRef, useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Draft } from "./draft";
import type { EditorSection, Issue } from "./issues";
import type { PublishPanel } from "./publish-panel";

type Props = { draft: Draft; templateFree: boolean; issues: Issue[]; onGoTo: (section: EditorSection) => void };

export function PublishDialog({ draft, templateFree, issues, onGoTo }: Props) {
  const trigger = useRef<HTMLButtonElement>(null);
  const goAfterClose = useRef<EditorSection | null>(null);
  const [open, setOpen] = useState(false);
  // Mở lại khi tấm còn đang trượt xuống thì vẫn phải bắt đầu mới, không hiện kết quả của lần trước.
  const [visit, setVisit] = useState(0);
  const [Panel, setPanel] = useState<typeof PublishPanel | "loading" | "error">("loading");
  const label = draft.published ? "Cập nhật thiệp" : "Xuất bản thiệp";
  const close = () => setOpen(false);

  // Phần xuất bản chỉ tải khi cần. Bản mới vừa lên mạng thì file cũ có thể không còn, nên phải báo được lỗi.
  const load = () => import("./publish-panel").then((m) => setPanel(() => m.PublishPanel), () => setPanel("error"));

  function show() {
    setVisit((n) => n + 1);
    setOpen(true);
    void load();
  }

  useEffect(() => {
    // Vừa đăng nhập xong: mở lại đúng bước đang làm dở.
    if (!new URLSearchParams(window.location.search).has("xuat-ban")) return;
    window.history.replaceState(null, "", window.location.pathname);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL chỉ đọc được sau khi trang đã chạy ở trình duyệt
    setOpen(true);
    void load();
  }, []);

  return (
    <>
      <Button ref={trigger} onClick={show}>{label}</Button>
      <BottomSheet
        open={open}
        onClose={close}
        title={label}
        onClosed={() => {
          // Đóng xong mới cuộn tới phần cần sửa, vì lúc tấm còn mở thì trang bên dưới bị khoá.
          const section = goAfterClose.current;
          goAfterClose.current = null;
          if (section) onGoTo(section);
          else trigger.current?.focus({ preventScroll: true });
        }}
      >
        {Panel === "loading" && <div role="status"><span className="sr-only">Đang mở phần xuất bản…</span><Skeleton className="h-48 rounded-4xl" /></div>}
        {Panel === "error" && <p role="alert" className="rounded-3xl bg-background p-5">Chưa mở được phần xuất bản. Hãy kiểm tra mạng rồi tải lại trang; bản nháp đã lưu vẫn còn.</p>}
        {typeof Panel === "function" && <Panel key={visit} draft={draft} templateFree={templateFree} issues={issues} onClose={close} onGoTo={(section) => { goAfterClose.current = section; close(); }} />}
      </BottomSheet>
    </>
  );
}
