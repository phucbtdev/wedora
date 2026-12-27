import { preparePhotos, publish, type PublishResult } from "@/features/publish/actions";
import { resizeToJpeg } from "@/lib/compress-image";
import type { Draft } from "./draft";
import { currentDraft, flush, updateDraft } from "./draft-store";

/** Tải ảnh còn thiếu lên máy chủ rồi xuất bản bản nháp hiện tại. */
export async function publishDraft(slug: string, base: Draft["published"], onProgress: (text: string) => void): Promise<PublishResult> {
  onProgress("Đang chuẩn bị…");
  const { photos } = currentDraft().content;
  if (photos.length > 0) {
    const prepared = await preparePhotos(photos.map((p) => p.key ?? null));
    if (!prepared.ok) return prepared;
    const existing = new Set(prepared.existing);
    const missing = photos.filter((p) => !p.key || !existing.has(p.key));
    for (const [i, photo] of missing.entries()) {
      const upload = prepared.uploads[i];
      if (!upload || !photo.src.startsWith("data:")) {
        return { ok: false, message: `Ảnh ${photos.indexOf(photo) + 1} không còn trên máy chủ. Hãy xoá ảnh đó, thêm lại rồi thử lại.` };
      }
      onProgress(`Đang tải ảnh ${i + 1} trên ${missing.length}…`);
      const sent = await Promise.all(
        upload.targets.map(async ({ size, url }) => {
          const body = await resizeToJpeg(photo.src, size);
          return (await fetch(url, { method: "PUT", headers: { "content-type": "image/jpeg" }, body })).ok;
        }),
      );
      if (sent.includes(false)) return { ok: false, message: `Ảnh ${photos.indexOf(photo) + 1} chưa tải lên được. Hãy kiểm tra mạng rồi thử lại.` };
      // Ghi mã ngay, để lần thử lại không tải ảnh này thêm lần nữa.
      updateDraft((d) => ({ ...d, content: { ...d.content, photos: d.content.photos.map((p) => (p.id === photo.id ? { ...p, key: upload.key } : p)) } }));
    }
  }

  onProgress("Đang đưa thiệp lên mạng…");
  const { content, templateId } = currentDraft();
  const result = await publish({ slug, templateId, base, content: { ...content, photos: content.photos.map(({ id, key, width, height }) => ({ id, key, width, height })) } });
  if (result.ok) {
    updateDraft((d) => ({
      ...d,
      published: { weddingId: result.weddingId, revision: result.revision },
      changed: d.content !== content || d.templateId !== templateId,
    }));
    await flush();
  }
  return result;
}
