"use client";

import { signOut } from "@/features/publish/actions";
import { changePush, readPush } from "./actions";

/** `iphone`: iPhone chỉ cho website gửi thông báo sau khi được thêm vào màn hình chính. */
export type PushState = "on" | "off" | "blocked" | "unsupported" | "iphone";

const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
// iPad tự nhận là máy Mac, nhưng máy Mac thì không có màn hình cảm ứng.
const isIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

const subscription = async () => (await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription()) ?? null;
const sameKey = (s: PushSubscription, key: string) => {
  const bytes = s.options.applicationServerKey;
  return bytes !== null && btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "") === key;
};

export async function pushState(): Promise<PushState> {
  if (!supported()) return isIphone() ? "iphone" : "unsupported";
  if (Notification.permission === "denied") return "blocked";
  const current = await subscription();
  if (!current || Notification.permission !== "granted") return "off";
  const saved = await readPush(current.endpoint);
  return saved?.on && sameKey(current, saved.publicKey) ? "on" : "off";
}

/** Phải gọi ngay khi người dùng bấm, vì Safari chỉ hỏi quyền sau một cú bấm. */
export async function turnOn(): Promise<PushState> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return permission === "denied" ? "blocked" : "off";
  await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  const registration = await navigator.serviceWorker.ready;
  let current = await registration.pushManager.getSubscription();
  const info = await readPush(current?.endpoint);
  if (!info) throw new Error("Hết phiên đăng nhập");
  if (current && !sameKey(current, info.publicKey)) {
    await current.unsubscribe();
    current = null;
  }
  current ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: info.publicKey });
  if (!(await changePush(current.endpoint, true))) throw new Error("Không lưu được máy này");
  // Cho người dùng thấy ngay thông báo trông thế nào. Hiện không được thì cũng không sao, vì đã bật xong.
  await registration.showNotification("Đã bật thông báo", { body: "Có câu trả lời hoặc lời chúc mới, Wedora sẽ báo ở đây.", icon: "/icon-192.png", badge: "/badge-96.png", tag: "tin-moi" }).catch(() => {});
  return "on";
}

export async function turnOff() {
  const current = supported() ? await subscription() : null;
  if (!current) return;
  // Bỏ được một trong hai đầu là máy này hết nhận thông báo.
  const done = await Promise.allSettled([changePush(current.endpoint, false), current.unsubscribe()]);
  if (done.every((r) => r.status === "rejected" || !r.value)) throw new Error("Chưa tắt được");
}

/** Đăng xuất thì máy này thôi báo tin của tài khoản đó. Không để việc này giữ người dùng lại quá lâu. */
export async function signOutHere() {
  await Promise.race([turnOff().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 3000))]);
  await signOut();
}
