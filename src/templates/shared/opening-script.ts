/**
 * Mở thiệp. Hàm này còn được nhúng thẳng vào HTML (xem `opening.tsx`) để khách bấm được ngay khi JavaScript chưa tải xong,
 * nên phải tự đủ: không dùng gì ở ngoài hàm. Trạng thái nằm ở `data-state`, React không quản lý.
 */
export function bindOpening(root: HTMLElement) {
  if (root.dataset.bound) return;
  root.dataset.bound = "1";
  const key = root.dataset.opening;
  // Trình duyệt chặn bộ nhớ thì vẫn mở được, chỉ là lần sau phải mở lại.
  try {
    if (key && localStorage.getItem(key)) root.dataset.state = "open";
  } catch {}
  root.querySelector("button")!.addEventListener("click", () => {
    if (root.dataset.state) return;
    root.dataset.state = "opening";
    // Chuyển từ trang khác sang có thể để lại vị trí cuộn, làm bìa bị khuất phần đầu.
    window.scrollTo({ top: 0, behavior: "instant" });
    try {
      if (key) localStorage.setItem(key, "1");
    } catch {}
    // Phải gọi ngay trong cú bấm, nếu không iPhone sẽ chặn nhạc. Nhạc lỗi thì nút nhạc tự báo.
    const audio = root.closest("article")?.querySelector("audio");
    if (audio) audio.play().catch(() => {});
  });
}
