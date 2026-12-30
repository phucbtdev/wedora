// Chỉ để hiện thông báo khi có tin mới từ khách. Cố ý không can thiệp việc tải trang, để thiệp luôn là bản mới nhất.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  event.waitUntil(show());
});

async function show() {
  // Trình duyệt bắt buộc phải hiện thông báo, nên hỏi không được số lượng thì vẫn có câu chung.
  let body = "Có tin mới từ khách mời. Bấm để xem.";
  let url = "/khach-moi";
  try {
    const response = await fetch("/api/tin-moi", { credentials: "same-origin", signal: AbortSignal.timeout(8000) });
    const news = await response.json();
    const parts = [news.answers > 0 && `${news.answers} câu trả lời`, news.wishes > 0 && `${news.wishes} lời chúc`].filter(Boolean);
    if (parts.length > 0) body = `Bạn có ${parts.join(" và ")} chưa xem.`;
    if (typeof news.url === "string" && news.url.startsWith("/")) url = news.url;
  } catch {
    // Dùng câu chung ở trên.
  }
  // Cùng `tag` nên thông báo mới thay thông báo cũ, không xếp chồng khi nhiều khách trả lời liền nhau.
  await self.registration.showNotification("Tin mới từ khách mời", { body, icon: "/icon-192.png", badge: "/badge-96.png", tag: "tin-moi", data: { url } });
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(open(event.notification.data?.url ?? "/khach-moi"));
});

async function open(url) {
  const windows = await self.clients.matchAll({ type: "window" });
  // Không chuyển trang đang sửa thiệp hay đang xem thiệp; chỉ dùng lại trang Khách mời đã mở sẵn.
  const same = windows.find((w) => new URL(w.url).pathname === "/khach-moi");
  if (!same) return self.clients.openWindow(url);
  await same.focus();
  return same.navigate(url);
}
