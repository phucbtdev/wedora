"use client";

import { useSyncExternalStore } from "react";
import { applyStart, draftSchema, newDraft, stashKeyOf, type Draft } from "./draft";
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

/** Chạy trong một giao dịch: hoặc mọi thay đổi đều được ghi, hoặc không thay đổi nào. */
async function transact<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T> | void) {
  const db = await openDb();
  try {
    return await new Promise<T | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = run(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request?.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

/** Đọc một bản nháp cất riêng. Không có hoặc không đọc được thì trả về null. */
export async function readStashed(key: string): Promise<Draft | null> {
  return draftSchema.safeParse(await transact("readonly", (s) => s.get(key))).data ?? null;
}

export const stashedKeys = async () => ((await transact("readonly", (s) => s.getAllKeys())) ?? []).filter((k) => typeof k === "string");

async function readDraft(): Promise<Draft | null> {
  const raw = await transact("readonly", (s) => s.get(KEY));
  if (raw === undefined) return null;
  const parsed = draftSchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  await transact("readwrite", (s) => void s.put(raw, "unreadable"));
  throw new Error("Bản nháp đã lưu không đúng cấu trúc");
}

const writeDraft = (draft: Draft) => transact("readwrite", (s) => void s.put(draft, KEY));

const initial: State = { status: "loading", draft: newDraft() };
let state = initial;
let started = false;
let loaded: Promise<void> | undefined;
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
  await takeStart();
}

/** Chờ bản nháp trên máy mở xong. */
export const ready = () => (loaded ??= load());

/** Mở bản nháp khác. Bản đang mở được cất dưới `stashKey`, và bản lấy ra từ `from` thôi nằm trong chỗ cất. */
export async function replaceDraft(next: Draft, { stashKey, from }: { stashKey: string | null; from?: string }) {
  if (!(await flush())) throw new Error("Bản nháp đang mở chưa lưu được");
  const previous = state.draft;
  await transact("readwrite", (s) => {
    if (from) s.delete(from);
    if (stashKey) s.put(previous, stashKey);
    s.put(next, KEY);
  });
  setState({ status: "saved", draft: next });
}

async function takeStart() {
  const start = takeStartChoice();
  if (!Object.values(start).some(Boolean)) return;
  if (start.fresh) {
    try {
      return await replaceDraft(applyStart(newDraft(), start), { stashKey: stashKeyOf(state.draft) });
    } catch {
      // Chưa cất được bản đang mở thì không ghi đè nó; trình sửa báo lỗi lưu như thường.
      return setState({ ...state, status: "error" });
    }
  }
  updateDraft((d) => applyStart(d, start));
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
    if (state.status === "loading") void ready();
    else void takeStart();
    window.addEventListener("pagehide", () => void flush());
    document.addEventListener("visibilitychange", () => void (document.hidden ? flush() : refresh()));
  } else if (state.status !== "loading") {
    // Vào lại từ trang chủ mà không tải lại trang: vẫn nhận tên và mẫu vừa chọn.
    void takeStart();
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
