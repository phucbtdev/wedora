"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { EditorSection } from "./issues";

/**
 * Giữ bản xem trước đi cùng phần đang sửa. Trên máy tính, mở phần nào thì thiệp cuộn tới phần đó;
 * trên điện thoại, bấm Xem thì tới đúng phần vừa mở, bấm Sửa thì về chỗ đang làm dở.
 */
export function usePreviewSync() {
  const preview = useRef<HTMLElement>(null);
  const last = useRef<EditorSection | null>(null);
  const formScroll = useRef(0);
  const [shown, setShown] = useState<"edit" | "view">("edit");

  // Phần ở trên bìa, đang ẩn hoặc chưa có nội dung thì không có dải riêng trên thiệp.
  const part = () => (last.current ? preview.current?.querySelector<HTMLElement>(`[data-part="${last.current}"]`) : null);

  useLayoutEffect(() => {
    const target = shown === "view" ? part() : null;
    if (target) target.scrollIntoView({ block: "start", behavior: "instant" });
    else window.scrollTo({ top: shown === "edit" ? formScroll.current : 0, behavior: "instant" });
  }, [shown]);

  return {
    preview,
    follow(id: EditorSection) {
      last.current = id;
      const box = preview.current;
      // Trên điện thoại bản xem trước đang ẩn, hoặc không phải khung cuộn riêng.
      if (!box || box.scrollHeight <= box.clientHeight) return;
      const target = part();
      if (target) box.scrollTo({ top: target.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop });
      else if (id === "cover" || id === "couple") box.scrollTo({ top: 0 });
    },
    switching(next: "edit" | "view") {
      if (next === "view") formScroll.current = window.scrollY;
      setShown(next);
    },
  };
}
