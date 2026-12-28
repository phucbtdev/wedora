"use client";

import { ArrowLeft, ArrowRight, ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MAX_PHOTOS, type WeddingContent } from "@/lib/wedding-view";
import { useAddPhotos } from "./use-add-photos";
import { moveItem, useRemoveItem } from "./use-content";

const iconButton = "grid size-11 place-items-center rounded-full hover:bg-muted disabled:opacity-30";

export function PhotosForm({ content }: { content: WeddingContent }) {
  const removeItem = useRemoveItem();
  const { photos } = content;
  const { input, busy, error, room, open } = useAddPhotos(photos.length, "Chọn ảnh cưới");

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((p, i) => (
          <li key={p.id}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh là data URL trên máy người dùng */}
            <img src={p.src} alt={`Ảnh ${i + 1}`} width={p.width} height={p.height} loading="lazy" decoding="async" className="bg-muted aspect-square w-full rounded-2xl object-cover" />
            <div className="flex justify-between">
              <button type="button" className={iconButton} disabled={i === 0} onClick={() => moveItem("photos", p.id, -1)} aria-label={`Đưa ảnh ${i + 1} lên trước`}><ArrowLeft className="size-5" /></button>
              <button type="button" className={iconButton} onClick={() => removeItem("photos", p, i, "một ảnh")} aria-label={`Xoá ảnh ${i + 1}`}><Trash2 className="size-5" /></button>
              <button type="button" className={iconButton} disabled={i === photos.length - 1} onClick={() => moveItem("photos", p.id, 1)} aria-label={`Đưa ảnh ${i + 1} ra sau`}><ArrowRight className="size-5" /></button>
            </div>
          </li>
        ))}
      </ul>
      {input}
      {room > 0 && <Button variant="outline" className="self-start" disabled={busy} onClick={open}><ImagePlus aria-hidden="true" className="size-5" />{busy ? "Đang thêm ảnh…" : "Thêm ảnh"}</Button>}
      <p className="text-sm text-muted-foreground">{photos.length} trên {MAX_PHOTOS} ảnh. Ảnh đầu tiên hiện lớn nhất.</p>
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
    </>
  );
}
