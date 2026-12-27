"use client";

import { useState, useTransition } from "react";
import { signInWithGoogle } from "./actions";
import { Button } from "@/components/ui/button";

/** `before` trả về câu báo lỗi nếu chưa thể rời trang, ví dụ bản nháp chưa lưu xong. */
export function GoogleSignIn({ before }: { before?: () => Promise<string> }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const signIn = () =>
    start(async () => {
      const problem = (await before?.()) ?? "";
      setError(problem);
      if (!problem) await signInWithGoogle();
    });
  return (
    <>
      <Button size="lg" onClick={signIn} disabled={pending} className="self-start">{pending ? "Đang mở Google…" : "Tiếp tục với Google"}</Button>
      {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
    </>
  );
}
