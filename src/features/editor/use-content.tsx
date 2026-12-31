"use client";

import { createContext, useContext } from "react";
import { isDemoPhoto, isDemoSchedule, isDemoStory } from "@/lib/demo-wedding";
import type { ScheduleItem, WeddingContent } from "@/lib/wedding";
import { currentDraft, updateDraft } from "./draft-store";

export const setContent = (change: (c: WeddingContent) => WeddingContent) => updateDraft((d) => ({ ...d, changed: true, content: change(d.content) }));

type ListKey = "events" | "story" | "photos" | "gifts";
type Items = { [K in ListKey]: WeddingContent[K][number] };

const replaceList = <K extends ListKey>(key: K, change: (items: Items[K][]) => Items[K][]) =>
  setContent((c) => ({ ...c, [key]: change(c[key] as Items[K][]) }));

// Không dùng crypto.randomUUID vì nó không có khi mở bằng http trong mạng nội bộ.
export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const addItem = <K extends ListKey>(key: K, item: Items[K]) => replaceList(key, (items) => [...items, item]);

export const patchItem = <K extends ListKey>(key: K, id: string, patch: Partial<Items[K]>) =>
  replaceList(key, (items) => items.map((x) => (x.id === id ? { ...x, ...patch } : x)));

export const setSchedule = (eventId: string, change: (items: ScheduleItem[]) => ScheduleItem[]) =>
  replaceList("events", (events) => events.map((e) => (e.id === eventId ? { ...e, schedule: change(e.schedule) } : e)));

export const patchScheduleItem = (eventId: string, id: string, patch: Partial<ScheduleItem>) =>
  setSchedule(eventId, (items) => items.map((x) => (x.id === id ? { ...x, ...patch } : x)));

export const moveItem = (key: ListKey, id: string, step: -1 | 1) =>
  replaceList(key, (items) => {
    const from = items.findIndex((x) => x.id === id);
    const to = from + step;
    if (from < 0 || to < 0 || to >= items.length) return items;
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    return next;
  });

export type Undo = { label: string; restore: () => void; /** Lời báo đổi mẫu tự ẩn, vì đổi lại mẫu cũ lúc nào cũng được */ template?: boolean };
export const UndoContext = createContext<(undo: Undo) => void>(() => {});

/** Xoá hết lịch trình, câu chuyện và ảnh mẫu còn y nguyên; phần đã sửa thì giữ. */
export function useClearDemo() {
  const offerUndo = useContext(UndoContext);
  return {
    clearStory() {
      const before = currentDraft().content.story;
      replaceList("story", (items) => items.filter((s) => !isDemoStory(s)));
      offerUndo({ label: "Đã xoá chuyện mẫu.", restore: () => replaceList("story", (items) => [...before.filter(isDemoStory), ...items]) });
    },
    clearPhotos() {
      const demo = currentDraft().content.photos.filter(isDemoPhoto);
      replaceList("photos", (items) => items.filter((p) => !isDemoPhoto(p)));
      offerUndo({ label: "Đã xoá ảnh mẫu.", restore: () => replaceList("photos", (items) => [...demo, ...items]) });
    },
    clearSchedule() {
      const before = currentDraft().content.events.filter(isDemoSchedule);
      for (const e of before) setSchedule(e.id, () => []);
      offerUndo({ label: "Đã xoá lịch trình mẫu.", restore: () => before.forEach((e) => setSchedule(e.id, (items) => [...e.schedule, ...items])) });
    },
  };
}

/** Xoá một mục và cho hoàn tác. Hoàn tác chỉ chèn lại mục đó, nên không làm mất những gì sửa sau khi xoá. */
export function useRemoveItem() {
  const offerUndo = useContext(UndoContext);
  return <K extends ListKey>(key: K, item: Items[K], index: number, label: string) => {
    replaceList(key, (items) => items.filter((x) => x.id !== item.id));
    offerUndo({ label: `Đã xoá ${label}.`, restore: () => replaceList(key, (items) => items.toSpliced(index, 0, item)) });
  };
}
