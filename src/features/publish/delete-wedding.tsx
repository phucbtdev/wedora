"use client";

import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteWedding } from "./actions";
import type { PublishedWedding } from "./weddings";

/** Xoá hẳn một thiệp. Không hoàn tác được, nên phải hỏi lại và nói rõ mất gì. */
export function DeleteWedding({ wedding, last, onDeleted }: { wedding: PublishedWedding; /** Thiệp duy nhất của tài khoản, nên gói mất theo */ last: boolean; onDeleted: () => void }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const remove = () =>
    start(async () => {
      setError("");
      try {
        const result = await deleteWedding(wedding.weddingId);
        if (!result.ok) return setError(result.message);
      } catch {
        return setError("Chưa xoá xong. Thiệp có thể đang tạm ẩn; hãy kiểm tra mạng rồi bấm xoá lần nữa.");
      }
      // Thiệp đã xoá rồi; không dọn được bản sửa dở trên máy thì bản đó chỉ còn là một bản nháp.
      await import("@/features/editor/switch-draft").then((d) => d.forgetWedding(wedding.weddingId)).catch((e: unknown) => console.error("Không dọn được bản nháp của thiệp đã xoá", e));
      onDeleted();
    });

  if (!asking) {
    return <Button variant="outline" size="lg" className="w-full bg-background text-destructive" onClick={() => setAsking(true)}><Trash2 aria-hidden="true" className="size-5" />Xoá thiệp</Button>;
  }
  return (
    <div role="group" aria-label="Xác nhận xoá thiệp" className="flex flex-col gap-3 rounded-3xl bg-background p-5">
      <p className="font-semibold wrap-anywhere">Xoá hẳn thiệp {wedding.couple}?</p>
      <p>Link /{wedding.slug} sẽ không mở được nữa. Nội dung, ảnh, <strong className="font-semibold">danh sách khách, câu trả lời và lời chúc</strong> và phần sửa dở trên máy này đều mất, không lấy lại được.{wedding.studio ? " Lượt đã dùng cho thiệp này không được hoàn lại." : wedding.plan !== "free" && (last ? <> Đây là thiệp duy nhất của bạn nên gói {wedding.planName} <strong className="font-semibold">cũng mất theo</strong>.</> : <> Gói {wedding.planName} vẫn còn cho các thiệp khác.</>)}</p>
      <p className="text-sm text-muted-foreground">Chỉ muốn khách tạm thời không xem được thì hãy tạm ẩn thiệp, không cần xoá.</p>
      <Button autoFocus variant="outline" size="lg" disabled={pending} onClick={() => setAsking(false)}>Giữ lại thiệp</Button>
      <Button variant="destructive" size="lg" disabled={pending} onClick={remove}>{pending ? "Đang xoá…" : "Xoá hẳn thiệp"}</Button>
      {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
    </div>
  );
}
