"use client";

import { useRef, useState } from "react";
import { compressImage } from "@/lib/compress-image";
import { isDemoPhoto } from "@/lib/demo-wedding";
import { MAX_PHOTOS, type Photo } from "@/lib/wedding-view";
import { newId, setContent } from "./use-content";

/** Thêm ảnh vào album, dùng chung cho form và cho nút ngay trên thiệp. Có ảnh thật thì ảnh mẫu tự nhường chỗ. */
export function useAddPhotos(photos: Photo[], label: string) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const room = MAX_PHOTOS - photos.filter((p) => !isDemoPhoto(p)).length;

  async function add(files: File[]) {
    setBusy(true);
    const unreadable: string[] = [];
    // Nén lần lượt: nhiều ảnh gốc cùng lúc dễ làm điện thoại hết bộ nhớ.
    for (const file of files.slice(0, room)) {
      try {
        const photo = { id: newId(), ...(await compressImage(file)) };
        setContent((c) => {
          const mine = c.photos.filter((p) => !isDemoPhoto(p));
          return mine.length < MAX_PHOTOS ? { ...c, photos: [...mine, photo] } : c;
        });
      } catch {
        unreadable.push(file.name);
      }
    }
    setError(
      [
        unreadable.length > 0 && `Không đọc được ${unreadable.join(", ")}. Hãy chọn ảnh JPG hoặc PNG.`,
        files.length > room && `Chỉ thêm ${room} ảnh đầu vì mỗi thiệp có tối đa ${MAX_PHOTOS} ảnh.`,
      ].filter(Boolean).join(" "),
    );
    setBusy(false);
  }

  const input = (
    <input
      ref={ref}
      type="file"
      accept="image/*"
      multiple
      hidden
      aria-label={label}
      onChange={(e) => {
        const files = [...(e.target.files ?? [])];
        e.target.value = "";
        if (files.length > 0) void add(files);
      }}
    />
  );
  return { input, busy, error, room, open: () => ref.current?.click() };
}
