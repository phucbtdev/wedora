"use client";

import { ArrowLeft, ArrowRight, ImagePlus, Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MAX_PHOTOS, type Photo } from "@/lib/wedding-view";
import type { AlbumEdit } from "@/templates/shared/edit-text";
import { useAddPhotos } from "./use-add-photos";
import { moveItem, useRemoveItem } from "./use-content";

const toolButton = "grid size-11 place-items-center rounded-full hover:bg-muted aria-disabled:opacity-30";

type PhotoProps = { photo: Photo; index: number; count: number; selected: boolean; onSelect: (id: string | null) => void };

function PhotoTools({ photo, index, count, selected, onSelect }: PhotoProps) {
  const removeItem = useRemoveItem();
  const tools = useRef<HTMLDivElement>(null);
  const lastIndex = useRef(index);
  const name = `ảnh ${index + 1}`;

  // Ảnh đổi chỗ thì cuộn theo, để bấm tiếp được mà không phải tìm lại.
  useEffect(() => {
    if (lastIndex.current !== index && selected) tools.current?.scrollIntoView({ block: "nearest" });
    lastIndex.current = index;
  }, [index, selected]);

  return (
    <div className="absolute inset-0 font-sans text-foreground">
      <button
        type="button"
        aria-expanded={selected}
        aria-label={`Sửa ${name} trên thiệp`}
        onClick={() => onSelect(selected ? null : photo.id)}
        className={`absolute inset-0 size-full -outline-offset-4 focus-visible:outline-4 focus-visible:outline-primary ${selected ? "outline-4 outline-primary" : ""}`}
      >
        {!selected && <span className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-background shadow-lg"><Pencil aria-hidden="true" className="size-4" /></span>}
      </button>
      {selected && (
        // Không dùng `disabled` ở hai đầu, vì nút đang bấm mà bị khoá thì bàn phím mất vị trí.
        <div ref={tools} role="group" aria-label={`Sửa ${name}`} className="absolute bottom-2 left-1/2 flex -translate-x-1/2 scroll-mt-40 scroll-mb-32 rounded-full bg-background shadow-lg">
          <button type="button" className={toolButton} aria-disabled={index === 0} onClick={() => moveItem("photos", photo.id, -1)} aria-label={`Đưa ${name} lên trước, trên thiệp`}><ArrowLeft aria-hidden="true" className="size-5" /></button>
          <button type="button" className={toolButton} onClick={() => { onSelect(null); removeItem("photos", photo, index, "một ảnh"); }} aria-label={`Xoá ${name} trên thiệp`}><Trash2 aria-hidden="true" className="size-5" /></button>
          <button type="button" className={toolButton} aria-disabled={index === count - 1} onClick={() => moveItem("photos", photo.id, 1)} aria-label={`Đưa ${name} ra sau, trên thiệp`}><ArrowRight aria-hidden="true" className="size-5" /></button>
        </div>
      )}
    </div>
  );
}

function AddPhotos({ count }: { count: number }) {
  const { input, busy, error, room, open } = useAddPhotos(count, "Chọn ảnh cho album trên thiệp");
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-6 text-center text-base">
      {input}
      {room > 0 ? (
        <button type="button" disabled={busy} onClick={open} className="flex min-h-11 items-center gap-2 rounded-full bg-background px-4 font-sans font-medium text-foreground shadow-lg">
          <ImagePlus aria-hidden="true" className="size-5" />{busy ? "Đang thêm ảnh…" : "Thêm ảnh vào album"}
        </button>
      ) : <p>Album đã đủ {MAX_PHOTOS} ảnh.</p>}
      {count === 0 && <p>Album chưa có ảnh. Khách chỉ thấy phần này khi bạn thêm ảnh.</p>}
      {error && <p role="alert" className="rounded-2xl bg-background px-3 py-2 font-sans text-sm font-medium wrap-anywhere text-destructive">{error}</p>}
    </div>
  );
}

/** Các nút sửa album để đưa vào mẫu thiệp. Mỗi lúc chỉ một ảnh mở thanh sửa. */
export function useAlbumEdit(photos: Photo[]): AlbumEdit {
  const [selected, setSelected] = useState<string | null>(null);
  return {
    photo: (photo, index) => <PhotoTools photo={photo} index={index} count={photos.length} selected={selected === photo.id} onSelect={setSelected} />,
    add: <AddPhotos count={photos.length} />,
  };
}
