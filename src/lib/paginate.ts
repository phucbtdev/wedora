/** Trang cần xem trong `total` mục. Số trang sai hoặc quá lớn thì đưa về trang gần nhất. */
export function pageOf(total: number, requested: string | undefined, size: number) {
  const pages = Math.max(1, Math.ceil(total / size));
  const wanted = /^\d{1,6}$/.test(requested ?? "") ? Number(requested) : 1;
  const page = Math.min(pages, Math.max(1, wanted));
  return { page, pages, start: (page - 1) * size };
}

/** Cắt danh sách theo trang. */
export function paginate<T>(items: readonly T[], requested: string | undefined, size: number) {
  const { page, pages, start } = pageOf(items.length, requested, size);
  return { page, pages, items: items.slice(start, start + size) };
}

/** Các số cần hiện: trang đầu, trang cuối và quanh trang đang xem. `null` là dấu ba chấm. */
export function pageNumbers(page: number, pages: number): (number | null)[] {
  const shown = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return shown.flatMap((n, i) => {
    const gap = n - (shown[i - 1] ?? 0);
    // Chỉ thiếu đúng một số thì hiện luôn số đó, vì dấu ba chấm cũng chiếm chừng ấy chỗ.
    return gap === 2 ? [n - 1, n] : gap > 2 ? [null, n] : [n];
  });
}
