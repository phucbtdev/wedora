"use client";

import { ArrowLeft, ArrowRight, ImagePlus, Images, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { demoPhotos, isDemoPhoto } from "@/lib/demo-wedding";
import { MAX_PHOTOS, type WeddingContent } from "@/lib/wedding-view";
import { DemoNotice } from "./demo-notice";
import { useAddPhotos } from "./use-add-photos";
import { moveItem, setContent, useClearDemo, useRemoveItem } from "./use-content";

const iconButton = "grid size-11 place-items-center rounded-full hover:bg-muted disabled:opacity-30";

export function PhotosForm({ content, templateId, freePhotos }: { content: WeddingContent; templateId: string; /** Số ảnh của gói miễn phí */ freePhotos: number }) {
  const removeItem = useRemoveItem();
  const { clearPhotos } = useClearDemo();
  const { photos } = content;
  const { input, busy, error, room, open } = useAddPhotos(photos, "Chọn ảnh cưới");

  return (
    <>
      {photos.some(isDemoPhoto) && <DemoNotice text="Đây là ảnh mẫu. Thêm ảnh của bạn thì ảnh mẫu tự được thay." action="Xoá ảnh mẫu" onClear={clearPhotos} />}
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
      <div className="flex flex-wrap gap-2">
        {room > 0 && <Button variant="outline" disabled={busy} onClick={open}><ImagePlus aria-hidden="true" className="size-5" />{busy ? "Đang thêm ảnh…" : "Thêm ảnh"}</Button>}
        {photos.length === 0 && !busy && <Button variant="outline" onClick={() => setContent((c) => ({ ...c, photos: demoPhotos(templateId) }))}><Images aria-hidden="true" className="size-5" />Dùng ảnh mẫu</Button>}
      </div>
      <p className="text-sm text-muted-foreground">{photos.length} trên {MAX_PHOTOS} ảnh. Bốn ảnh đầu nằm xen giữa các phần của thiệp, ảnh còn lại gom vào album gần cuối.{photos.length > freePhotos && ` Từ ảnh thứ ${freePhotos + 1} cần gói trả phí khi xuất bản.`}</p>
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
    </>
  );
}
