"use client";

import { useEffect, useState } from "react";
import { reloadAccount } from "@/features/publish/account-store";
import { markSeen } from "./actions";
import { isNew } from "./is-new";

export type SeenAt = { answers: string; wishes: string };
type Kind = keyof SeenAt;

/**
 * Đánh dấu đã xem khi mở đúng mục đó, đến thứ mới nhất đang hiện chứ không đến giờ hiện tại,
 * để thứ vừa gửi đến mà trang chưa tải vẫn được báo.
 */
export function useSeen(weddingId: string, seenAt: SeenAt, times: Record<Kind, (string | null)[]>, open: Kind | null) {
  // Giữ mốc lúc vào trang, để nhãn "Mới" không biến mất ngay khi vừa mở.
  const [first] = useState(seenAt);
  const [seen, setSeen] = useState(seenAt);
  const latest = open && times[open].reduce<string>((max, at) => (at && at > max ? at : max), seen[open]);
  const unseen = open !== null && latest !== seen[open];

  useEffect(() => {
    if (!open || !latest || !unseen) return;
    markSeen(weddingId, open, latest).then(
      () => {
        setSeen((s) => ({ ...s, [open]: latest }));
        reloadAccount();
      },
      // Lần mở sau sẽ đánh dấu lại; đến lúc đó số báo vẫn còn, không mất gì.
      (e: unknown) => console.error("Chưa đánh dấu được là đã xem", e),
    );
  }, [weddingId, open, latest, unseen]);

  const count = (kind: Kind) => (kind === open ? 0 : times[kind].filter((at) => isNew(at, seen[kind])).length);
  return { first, news: { answers: count("answers"), wishes: count("wishes") } };
}
