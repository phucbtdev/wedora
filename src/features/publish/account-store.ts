"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getAccount, type Account } from "./actions";

type State = Account | "loading" | "error";

// Dùng chung cho header, trang đăng nhập và hộp xuất bản, để đăng nhập hay đăng xuất ở một nơi thì mọi nơi đổi theo.
let current: State = "loading";
let latest: Promise<Account> | null = null;
const listeners = new Set<() => void>();

const set = (next: State) => {
  current = next;
  listeners.forEach((l) => l());
};

/** Ghi đè bằng trạng thái vừa biết chắc, và bỏ qua lần hỏi máy chủ đang chạy vì kết quả của nó đã cũ. */
export function setAccount(next: Account) {
  latest = null;
  set(next);
}

export function refreshAccount(): Promise<Account> {
  if (latest) return latest;
  const request = getAccount();
  latest = request;
  const finish = (next: State) => {
    if (latest !== request) return;
    latest = null;
    set(next);
  };
  request.then(finish, () => finish(typeof current === "object" ? current : "error"));
  return request;
}

/** Hỏi lại máy chủ dù đang có lần hỏi khác chạy dở, vì kết quả của lần đó có thể đã cũ. */
export function reloadAccount() {
  latest = null;
  refreshAccount().catch(() => {});
}

const FRESH = 30_000;
let hiddenAt = 0;

/** Quay lại trang sau một lúc thì cập nhật số báo. Không hỏi máy chủ liên tục khi không ai nhìn. */
function onVisibility() {
  if (document.hidden) hiddenAt = Date.now();
  else if (Date.now() - hiddenAt > FRESH && typeof current === "object" && current.state === "signed-in") refreshAccount().catch(() => {});
}

const subscribe = (listener: () => void) => {
  if (listeners.size === 0) document.addEventListener("visibilitychange", onVisibility);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) document.removeEventListener("visibilitychange", onVisibility);
  };
};

export function useAccount(): State {
  // Lỗi đã nằm trong trạng thái "error".
  useEffect(() => void refreshAccount().catch(() => {}), []);
  return useSyncExternalStore(subscribe, () => current, () => "loading");
}
