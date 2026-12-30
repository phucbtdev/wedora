/**
 * Mở thiệp. Hàm này còn được nhúng thẳng vào HTML (xem `opening.tsx`) để khách bấm được ngay khi JavaScript chưa tải xong,
 * nên phải tự đủ: không dùng gì ở ngoài hàm. Trạng thái nằm ở `data-state`, React không quản lý.
 */
export function bindOpening(root: HTMLElement) {
  if (root.dataset.bound) return;
  root.dataset.bound = "1";
  const button = root.querySelector("button")!;
  // Link chung: khách ghi tên thì thiệp gọi tên. Khoá và tên sự kiện khớp với `lib/guest-name.ts`.
  const input = root.querySelector("input");
  const key = input?.dataset.nameKey;
  if (input && key) {
    try {
      input.value ||= localStorage.getItem(key) ?? "";
    } catch {}
    input.addEventListener("keydown", (e) => {
      // Đang ghép dấu tiếng Việt thì Enter chỉ để chốt chữ.
      if (e.key === "Enter" && !e.isComposing) button.click();
    });
  }
  button.addEventListener("click", () => {
    if (root.dataset.state) return;
    if (input && key) {
      const name = input.value.trim();
      root.dataset.guestName = name;
      try {
        localStorage.setItem(key, name);
      } catch {}
      window.dispatchEvent(new Event("wedora-ten-khach"));
      // Đóng bàn phím của điện thoại.
      input.blur();
    }
    root.dataset.state = "opening";
    // Chuyển từ trang khác sang có thể để lại vị trí cuộn, làm bìa bị khuất phần đầu.
    window.scrollTo({ top: 0, behavior: "instant" });
    // Phải gọi ngay trong cú bấm, nếu không iPhone sẽ chặn nhạc. Nhạc lỗi thì nút nhạc tự báo.
    const audio = root.closest("article")?.querySelector("audio");
    if (audio) audio.play().catch(() => {});
  });
}
