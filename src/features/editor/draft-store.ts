"use client";

import { useSyncExternalStore } from "react";
import { applyStart, draftSchema, newDraft, type Draft } from "./draft";
import { takeStartChoice } from "./start-choice";

// Bản nháp nằm trong IndexedDB của trình duyệt; localStorage quá nhỏ cho ảnh.
// Khi có tài khoản, thay readDraft/writeDraft bằng lời gọi máy chủ.
const DB = "wedora";
const STORE = "drafts";
const KEY = "current";
const SAVE_DELAY = 400;

/** "unreadable": có bản nháp cũ nhưng không đọc được; bản đó được giữ lại dưới khoá riêng. */
export type SaveStatus = "loading" | "saving" | "saved" | "error" | "unreadable";
type State = { status: SaveStatus; draft: Draft };

function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function put(db: IDBDatabase, key: string, value: unknown) {
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

async function readDraft(): Promise<Draft | null> {
  const db = await openDb();
  try {
    const raw = await new Promise<unknown>((resolve, reject) => {
      const req = db.transaction(STORE).objectStore(STORE).get(KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    if (raw === undefined) return null;
    const parsed = draftSchema.safeParse(raw);
    if (parsed.success) return parsed.data;
    await put(db, "unreadable", raw);
    throw new Error("Bản nháp đã lưu không đúng cấu trúc");
  } finally {
    db.close();
  }
}

async function writeDraft(draft: Draft) {
  const db = await openDb();
  try {
    await put(db, KEY, draft);
  } finally {
    db.close();
  }
}

const initial: State = { status: "loading", draft: newDraft() };
let state = initial;
let started = false;
let dirty = false;
let timer: ReturnType<typeof setTimeout> | undefined;
let queue: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();

function setState(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

/** Ghi ngay phần chưa lưu. Trả về true khi mọi thứ đã nằm trong máy. */
export async function flush() {
  clearTimeout(timer);
  if (!dirty) {
    await queue;
    return !dirty;
  }
  dirty = false;
  const { draft } = state;
  // Ghi lần lượt, để bản cũ không bao giờ đè lên bản mới.
  queue = queue
    .then(() => writeDraft(draft))
    .then(
      () => { if (!dirty && state.draft === draft) setState({ status: "saved", draft }); },
      () => { dirty = true; setState({ ...state, status: "error" }); },
    );
  await queue;
  return !dirty;
}

async function load() {
  try {
    setState({ status: "saved", draft: (await readDraft()) ?? newDraft() });
  } catch {
    setState({ status: "unreadable", draft: newDraft() });
  }
  takeStart();
}

function takeStart() {
  const start = takeStartChoice();
  if (Object.values(start).some(Boolean)) updateDraft((d) => applyStart(d, start));
}

/** Quay lại tab: lấy thay đổi có thể đã được lưu từ tab khác. */
async function refresh() {
  if (dirty || state.status !== "saved") return;
  const before = state.draft;
  const saved = await readDraft().catch(() => null);
  if (saved && !dirty && state.draft === before) setState({ status: "saved", draft: saved });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) {
    started = true;
    void load();
    window.addEventListener("pagehide", () => void flush());
    document.addEventListener("visibilitychange", () => void (document.hidden ? flush() : refresh()));
  } else if (state.status !== "loading") {
    // Vào lại từ trang chủ mà không tải lại trang: vẫn nhận tên và mẫu vừa chọn.
    takeStart();
  }
  return () => {
    listeners.delete(listener);
    void flush();
  };
}

export function updateDraft(change: (d: Draft) => Draft) {
  dirty = true;
  setState({ status: "saving", draft: change(state.draft) });
  clearTimeout(timer);
  timer = setTimeout(() => void flush(), SAVE_DELAY);
}

export const currentDraft = () => state.draft;

export const useDraft = () => useSyncExternalStore(subscribe, () => state, () => initial);
