import { preparePhotos, publish, type PublishResult } from "@/features/publish/actions";
import { resizeToJpeg } from "@/lib/compress-image";
import { allPhotos, type Photo } from "@/lib/wedding-view";
import type { Draft } from "./draft";
import { currentDraft, flush, updateDraft } from "./draft-store";

/** Tải ảnh còn thiếu lên máy chủ rồi xuất bản bản nháp hiện tại. */
export async function publishDraft(slug: string, base: Draft["published"], onProgress: (text: string) => void): Promise<PublishResult> {
  onProgress("Đang chuẩn bị…");
  const before = currentDraft().content;
  const photos = allPhotos<Photo>(before);
  const nameOf = (id: string) => (id === before.coverPhoto?.id ? "Ảnh bìa" : before.gifts.some((g) => g.qr?.id === id) ? "Ảnh QR mừng cưới" : `Ảnh ${before.photos.findIndex((p) => p.id === id) + 1}`);
  if (photos.length > 0) {
    const prepared = await preparePhotos(photos.map((p) => p.key ?? null), base?.weddingId ?? null);
    if (!prepared.ok) return prepared;
    const existing = new Set(prepared.existing);
    const missing = photos.filter((p) => !p.key || !existing.has(p.key));
    for (const [i, photo] of missing.entries()) {
      const upload = prepared.uploads[i];
      if (!upload || !/^(data:|\/anh-mau\/)/.test(photo.src)) {
        return { ok: false, message: `${nameOf(photo.id)} không còn trên máy chủ. Hãy xoá ảnh đó, thêm lại rồi thử lại.` };
      }
      onProgress(`Đang tải ảnh ${i + 1} trên ${missing.length}…`);
      const sent = await Promise.all(
        upload.targets.map(async ({ size, url }) => {
          const body = await resizeToJpeg(photo.src, size);
          return (await fetch(url, { method: "PUT", headers: { "content-type": "image/jpeg" }, body })).ok;
        }),
      );
      if (sent.includes(false)) return { ok: false, message: `${nameOf(photo.id)} chưa tải lên được. Hãy kiểm tra mạng rồi thử lại.` };
      // Ghi mã ngay, để lần thử lại không tải ảnh này thêm lần nữa.
      const addKey = <P extends { id: string }>(p: P) => (p.id === photo.id ? { ...p, key: upload.key } : p);
      updateDraft((d) => ({ ...d, content: { ...d.content, coverPhoto: d.content.coverPhoto && addKey(d.content.coverPhoto), photos: d.content.photos.map(addKey), gifts: d.content.gifts.map((g) => ({ ...g, qr: g.qr && addKey(g.qr) })) } }));
    }
  }

  onProgress("Đang đưa thiệp lên mạng…");
  const { content, templateId } = currentDraft();
  const stored = ({ id, key, width, height }: Photo) => ({ id, key, width, height });
  const cover = content.coverPhoto;
  const slim = {
    ...content,
    coverPhoto: cover && { ...stored(cover), focus: cover.focus },
    photos: content.photos.map(stored),
    gifts: content.gifts.map((g) => ({ ...g, qr: g.qr && stored(g.qr) })),
  };
  const result = await publish({ slug, templateId, base, content: slim });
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
