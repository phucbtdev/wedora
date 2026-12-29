"use client";

import { useRef, useState } from "react";
import { compressImage } from "@/lib/compress-image";
import type { Photo } from "@/lib/wedding-view";
import { newId } from "./use-content";

/** Chọn một ảnh từ máy, nén rồi trả về. Dùng cho ảnh bìa và ảnh QR. */
export function useImageInput(label: string, onImage: (photo: Photo) => void) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function choose(file: File) {
    setBusy(true);
    setError("");
    try {
      onImage({ id: newId(), ...(await compressImage(file)) });
    } catch {
      setError(`Không đọc được ${file.name}. Hãy chọn ảnh JPG hoặc PNG.`);
    }
    setBusy(false);
  }

  const input = (
    <input
      ref={ref}
      type="file"
      accept="image/*"
      hidden
      aria-label={label}
      onChange={(e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (file) void choose(file);
      }}
    />
  );
  return { input, busy, error, open: () => ref.current?.click() };
}
