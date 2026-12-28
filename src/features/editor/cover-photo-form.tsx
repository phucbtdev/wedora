"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import { useContext, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { compressImage } from "@/lib/compress-image";
import type { WeddingContent } from "@/lib/wedding-view";
import { findTemplate } from "@/templates";
import { CoverScale } from "@/templates/cover-scale";
import { newId, setContent, UndoContext } from "./use-content";

function useCoverPhotoInput() {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function choose(file: File) {
    setBusy(true);
    setError("");
    try {
      const photo = await compressImage(file);
      // Ảnh dọc thường có mặt người ở nửa trên, nên giữ phần trên nhiều hơn.
      const coverPhoto = { id: newId(), ...photo, focus: photo.height > photo.width ? 30 : 50 };
      setContent((c) => ({ ...c, coverPhoto }));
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
      aria-label="Chọn ảnh bìa"
      onChange={(e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (file) void choose(file);
      }}
    />
  );
  return { input, busy, error, open: () => ref.current?.click() };
}

export function CoverPhotoForm({ content, templateId }: { content: WeddingContent; templateId: string }) {
  const { input, busy, error, open } = useCoverPhotoInput();
  const offerUndo = useContext(UndoContext);
  const id = useId();
  const { Cover } = findTemplate(templateId);
  const { coverPhoto } = content;

  function remove() {
    setContent((c) => ({ ...c, coverPhoto: null }));
    offerUndo({ label: "Đã bỏ ảnh bìa.", restore: () => setContent((c) => ({ ...c, coverPhoto })) });
  }

  return (
    <div className="flex items-start gap-4">
      <div aria-hidden="true" className="shrink-0 overflow-hidden rounded-2xl"><CoverScale width={132}><Cover content={content} /></CoverScale></div>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-4">
        <p className="text-muted-foreground">{coverPhoto ? "Đổi mẫu thì ảnh vẫn giữ, chỉ khung thay đổi." : "Thay tranh trên bìa bằng ảnh cưới của hai bạn."}</p>
        {coverPhoto && (
          <div className="w-full">
            <Label htmlFor={id}>Vị trí ảnh trong khung</Label>
            <input id={id} type="range" min={0} max={100} step={5} value={coverPhoto.focus} aria-describedby={`${id}-hint`} className="block h-11 w-full accent-primary"
              onChange={(e) => {
                const focus = Number(e.target.value);
                setContent((c) => ({ ...c, coverPhoto: c.coverPhoto && { ...c.coverPhoto, focus } }));
              }}
            />
            <p id={`${id}-hint`} className="text-sm text-muted-foreground">Kéo nếu mặt người bị cắt.</p>
          </div>
        )}
        {input}
        <Button variant="outline" disabled={busy} onClick={open}><ImagePlus aria-hidden="true" className="size-5" />{busy ? "Đang thêm ảnh…" : coverPhoto ? "Đổi ảnh" : "Chọn ảnh"}</Button>
        {coverPhoto && <Button variant="outline" onClick={remove}><Trash2 aria-hidden="true" className="size-5" />Bỏ ảnh</Button>}
        {error && <p role="alert" className="text-sm font-medium wrap-anywhere text-destructive">{error}</p>}
      </div>
    </div>
  );
}

/** Nút nổi trên bìa ở bản xem trước, để đổi ảnh mà không phải tìm trong form. */
export function CoverPhotoButton() {
  const { input, busy, error, open } = useCoverPhotoInput();
  return (
    <div className="absolute top-2 right-2 z-10 flex max-w-[60%] flex-col items-end gap-2 font-sans">
      {input}
      <button type="button" disabled={busy} onClick={open} className="flex min-h-11 items-center gap-1.5 rounded-full bg-background px-3.5 text-sm font-medium text-foreground shadow-lg">
        <ImagePlus aria-hidden="true" className="size-5" />{busy ? "Đang thêm…" : "Ảnh bìa"}
      </button>
      {error && <p role="alert" className="rounded-2xl bg-background px-3 py-2 text-left text-sm font-medium wrap-anywhere text-destructive shadow-lg">{error}</p>}
    </div>
  );
}
