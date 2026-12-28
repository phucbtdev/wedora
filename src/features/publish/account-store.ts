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

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export function useAccount(): State {
  // Lỗi đã nằm trong trạng thái "error".
  useEffect(() => void refreshAccount().catch(() => {}), []);
  return useSyncExternalStore(subscribe, () => current, () => "loading");
}
