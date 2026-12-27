"use client";

import { useState } from "react";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [result, setResult] = useState("");
  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => setResult("Đã sao chép"),
      () => setResult("Hãy nhấn giữ số để sao chép"),
    );
  return (
    <button type="button" onClick={copy} aria-label={`Sao chép ${label}`} className="min-h-12 rounded border border-current px-4 text-base">
      <span aria-live="polite">{result || "Sao chép"}</span>
    </button>
  );
}
