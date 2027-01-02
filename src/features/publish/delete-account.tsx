"use client";

import { UserX } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteAccount } from "./actions";
import type { PublishedWedding } from "./weddings";

/** Xoá hẳn tài khoản. Không hoàn tác được, nên phải hỏi lại và nói rõ mất gì. */
export function DeleteAccount({ email, weddings, credits, onDeleted }: { email: string; /** Lượt studio chưa dùng */ credits: number; weddings: PublishedWedding[]; onDeleted: () => void }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const remove = () =>
    start(async () => {
      setError("");
      try {
        const result = await deleteAccount();
        if (!result.ok) return setError(result.message);
      } catch {
        return setError("Chưa xoá xong. Hãy kiểm tra mạng rồi bấm xoá lần nữa.");
      }
      // Tài khoản đã xoá rồi; không dọn được bản sửa dở trên máy thì bản đó chỉ còn là một bản nháp.
      await import("@/features/editor/switch-draft")
        .then(async (d) => { for (const w of weddings) await d.forgetWedding(w.weddingId); })
        .catch((e: unknown) => console.error("Không dọn được bản nháp của tài khoản đã xoá", e));
      onDeleted();
    });

  if (!asking) {
    return <Button variant="outline" size="lg" className="w-full bg-background text-destructive" onClick={() => setAsking(true)}><UserX aria-hidden="true" className="size-5" />Xoá tài khoản</Button>;
  }
  return (
    <div role="group" aria-label="Xác nhận xoá tài khoản" className="flex flex-col gap-3 rounded-3xl bg-background p-5">
      <p className="font-semibold wrap-anywhere">Xoá hẳn tài khoản {email}?</p>
      {weddings.length > 0 ? (
        <p>{weddings.length > 1 ? `Cả ${weddings.length} thiệp của bạn` : `Thiệp ${weddings[0]!.couple}`} sẽ mất theo: đường link không mở được nữa, ảnh, <strong className="font-semibold">danh sách khách, câu trả lời và lời chúc</strong> bị xoá, không lấy lại được.</p>
      ) : (
        <p>Tên, email và mọi thứ Wedora đang giữ của bạn sẽ bị xoá, không lấy lại được.</p>
      )}
      {credits > 0 && <p><strong className="font-semibold">{credits.toLocaleString("vi-VN")} lượt tạo thiệp</strong> chưa dùng cũng mất, không được hoàn tiền tự động.</p>}
      <p className="text-sm text-muted-foreground">Bản nháp chưa xuất bản vẫn nằm trên máy này. Sau này bạn đăng nhập lại thì sẽ là một tài khoản mới.</p>
      <Button autoFocus variant="outline" size="lg" disabled={pending} onClick={() => { setAsking(false); setError(""); }}>Giữ lại tài khoản</Button>
      <Button variant="destructive" size="lg" disabled={pending} onClick={remove}>{pending ? "Đang xoá…" : "Xoá hẳn tài khoản"}</Button>
      {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
    </div>
  );
}
