"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

type Props<I, T> = { load: (input: I) => Promise<T | null>; input: I; loading: ReactNode; children: (data: T, reload: () => void) => ReactNode };

/** Tải dữ liệu quản trị, có đủ trạng thái chờ và lỗi. Đổi `input` thì nơi dùng phải đổi `key`. */
export function AdminData<I, T>({ load, input, loading, children }: Props<I, T>) {
  const [result, setResult] = useState<{ data: T } | "loading" | "denied" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    load(input).then(
      (data) => active && setResult(data === null ? "denied" : { data }),
      () => active && setResult("error"),
    );
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `input` là object mới mỗi lần vẽ; `key` lo việc tải lại
  }, [attempt]);

  const reload = () => {
    setResult("loading");
    setAttempt((n) => n + 1);
  };

  if (result === "loading") return <div role="status"><span className="sr-only">Đang tải…</span>{loading}</div>;
  if (result === "denied") return <p role="alert" className="rounded-3xl bg-background p-5">Không tìm thấy, hoặc phiên quản trị đã hết. Hãy tải lại trang.</p>;
  if (result === "error") {
    return (
      <div role="alert" className="rounded-3xl bg-background p-5">
        <p>Không tải được dữ liệu. Hãy kiểm tra mạng rồi thử lại.</p>
        <Button variant="outline" className="mt-4" onClick={reload}>Thử lại</Button>
      </div>
    );
  }
  return children(result.data, reload);
}
