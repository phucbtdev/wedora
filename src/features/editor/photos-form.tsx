"use client";

import { ArrowLeft, ArrowRight, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { compressImage } from "@/lib/compress-image";
import { MAX_PHOTOS, type WeddingContent } from "@/lib/wedding-view";
import { moveItem, newId, setContent, useRemoveItem } from "./use-content";

const iconButton = "grid size-11 place-items-center rounded-lg hover:bg-muted disabled:opacity-30";

export function PhotosForm({ content }: { content: WeddingContent }) {
  const input = useRef<HTMLInputElement>(null);
  const removeItem = useRemoveItem();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { photos } = content;
  const room = MAX_PHOTOS - photos.length;

  async function add(files: File[]) {
    setBusy(true);
    const unreadable: string[] = [];
    // Nén lần lượt: nhiều ảnh gốc cùng lúc dễ làm điện thoại hết bộ nhớ.
    for (const file of files.slice(0, room)) {
      try {
        const photo = { id: newId(), ...(await compressImage(file)) };
        setContent((c) => (c.photos.length < MAX_PHOTOS ? { ...c, photos: [...c.photos, photo] } : c));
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

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((p, i) => (
          <li key={p.id}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh là data URL trên máy người dùng */}
            <img src={p.src} alt={`Ảnh ${i + 1}`} width={p.width} height={p.height} loading="lazy" decoding="async" className="bg-muted aspect-square w-full rounded-lg object-cover" />
            <div className="flex justify-between">
              <button type="button" className={iconButton} disabled={i === 0} onClick={() => moveItem("photos", p.id, -1)} aria-label={`Đưa ảnh ${i + 1} lên trước`}><ArrowLeft className="size-5" /></button>
              <button type="button" className={iconButton} onClick={() => removeItem("photos", p, i, "một ảnh")} aria-label={`Xoá ảnh ${i + 1}`}><Trash2 className="size-5" /></button>
              <button type="button" className={iconButton} disabled={i === photos.length - 1} onClick={() => moveItem("photos", p.id, 1)} aria-label={`Đưa ảnh ${i + 1} ra sau`}><ArrowRight className="size-5" /></button>
            </div>
          </li>
        ))}
      </ul>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        aria-label="Chọn ảnh cưới"
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (files.length > 0) void add(files);
        }}
      />
      {room > 0 && <Button variant="outline" className="self-start" disabled={busy} onClick={() => input.current?.click()}>{busy ? "Đang thêm ảnh…" : "Thêm ảnh"}</Button>}
      <p className="text-sm text-muted-foreground">{photos.length} trên {MAX_PHOTOS} ảnh. Ảnh đầu tiên hiện lớn nhất.</p>
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
    </>
  );
}
