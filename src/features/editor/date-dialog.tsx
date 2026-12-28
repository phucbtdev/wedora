"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { lunarDate } from "@/lib/dates";
import type { WeddingContent } from "@/lib/wedding-view";
import type { DateTarget } from "@/templates/shared/edit-text";
import { TextField } from "./fields";
import { patchItem, setContent } from "./use-content";

/**
 * Hộp chọn ngày giờ khi bấm vào thiệp. Nằm ngoài thiệp, vì đổi ngày có thể làm lễ nhảy sang vị trí khác.
 * Thay đổi được ghi ngay như trong form, nút Xong chỉ để đóng.
 */
export function DateDialog({ target, content, onClose }: { target: DateTarget; content: WeddingContent; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const event = target.item === "events" ? content.events.find((e) => e.id === target.id) : undefined;
  const first = target.item === "events" ? target.field : "date";

  useEffect(() => {
    const el = dialog.current;
    if (!el || el.open) return;
    el.showModal();
    el.querySelector<HTMLInputElement>(`input[type=${first}]`)?.focus();
  }, [first]);

  const date = event ? event.date : content.date;
  const setDate = (next: string) => (event ? patchItem("events", event.id, { date: next }) : setContent((c) => ({ ...c, date: next })));

  return (
    <dialog ref={dialog} aria-labelledby="date-title" onClose={onClose} className="m-auto w-[min(360px,calc(100%-32px))] rounded-xl p-6 text-foreground shadow-xl backdrop:bg-foreground/50">
      <h2 id="date-title" className="text-xl font-semibold wrap-break-word">{event ? event.name.trim() || "Lễ chưa có tên" : "Ngày cưới"}</h2>
      <div className="mt-4 flex flex-col gap-4">
        <TextField label="Ngày" type="date" value={date} onValue={setDate} hint={lunarDate(date) || "Âm lịch tự tính theo ngày bạn chọn."} />
        {event && <TextField label="Giờ" type="time" value={event.time} onValue={(time) => patchItem("events", event.id, { time })} />}
        {!event && <p className="text-sm text-muted-foreground">Ngày này chỉ hiện trên bìa. Mỗi lễ có ngày riêng ở phần Lễ và tiệc.</p>}
      </div>
      <Button className="mt-6" onClick={() => dialog.current?.close()}>Xong</Button>
    </dialog>
  );
}
