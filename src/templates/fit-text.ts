/**
 * Cỡ chữ (px) để từ dài nhất nằm gọn trong bề rộng cho trước. Tên vẫn được xuống dòng giữa các từ,
 * nên chỉ cần tính theo từ; tên nhiều từ thì thu nhỏ thêm để không quá hai dòng. Nếu chỉ cần thu nhỏ ít
 * là vừa một dòng thì làm vậy, vì hai tên bị ngắt thành ba dòng rất dễ đọc nhầm.
 */
export function fitText(names: string[], maxSize: number, width: number, charRatio = 0.62) {
  const longestWord = Math.max(1, ...names.flatMap((n) => n.trim().split(/\s+/)).map((w) => w.length));
  const longestName = Math.max(1, ...names.map((n) => n.trim().length));
  const byWord = width / (longestWord * charRatio);
  const byTwoLines = (width * 1.6) / (longestName * charRatio);
  const byOneLine = width / (longestName * charRatio);
  const fits = byOneLine >= maxSize * 0.75 ? byOneLine : Math.min(byWord, byTwoLines);
  return Math.floor(Math.max(16, Math.min(maxSize, fits)));
}
