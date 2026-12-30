import { useState, useTransition } from "react";

/** Chạy một thao tác ghi rồi tải lại danh sách. `action` trả về câu báo lỗi, trống là đã xong. */
export function useSave(reload: () => Promise<void>) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const save = (action: () => Promise<string>, done?: () => void) =>
    start(async () => {
      setError("");
      try {
        const problem = await action();
        if (problem) return setError(problem);
      } catch {
        return setError("Chưa lưu được. Hãy kiểm tra mạng rồi thử lại.");
      }
      // Đã lưu xong; tải lại hỏng thì danh sách cũ vẫn còn, người dùng tải lại trang là thấy.
      await reload().catch(() => {});
      done?.();
    });
  return { pending, error, setError, save };
}
