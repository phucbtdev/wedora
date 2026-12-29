import "server-only";
import { z } from "zod";
import { slugSchema } from "@/lib/slug";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { publishedContentSchema, type PublishedContent, type WeddingContent } from "@/lib/wedding";

const BUCKET = "photos";
export const PHOTO_SIZES = [480, 960, 1600] as const;

const photoPath = (weddingId: string, key: string, size: number) => `${weddingId}/${key}/${size}.jpg`;

const rowSchema = z.object({
  id: z.uuid(),
  revision: z.int(),
  slug: z.string().nullable(),
  template_id: z.string().nullable(),
  content: z.unknown(),
  is_visible: z.boolean(),
  listed_at: z.string().nullable(),
});
const columns = "id, revision, slug, template_id, content, is_visible, listed_at";

export type StoredWedding = z.infer<typeof rowSchema>;

export async function findWeddingByOwner(ownerId: string): Promise<StoredWedding | null> {
  const { data, error } = await createAdminClient().from("weddings").select(columns).eq("owner_id", ownerId).maybeSingle();
  if (error) throw new Error(`Đọc đám cưới: ${error.message}`);
  return data ? rowSchema.parse(data) : null;
}

export async function ensureWedding(ownerId: string): Promise<StoredWedding> {
  const { error } = await createAdminClient().from("weddings").upsert({ owner_id: ownerId }, { onConflict: "owner_id", ignoreDuplicates: true });
  if (error) throw new Error(`Tạo đám cưới: ${error.message}`);
  const wedding = await findWeddingByOwner(ownerId);
  if (!wedding) throw new Error("Không tạo được đám cưới");
  return wedding;
}

/** Ghép địa chỉ ảnh vào nội dung đã lưu. */
export function withPhotoUrls(weddingId: string, content: PublishedContent): WeddingContent {
  const bucket = createAdminClient().storage.from(BUCKET);
  const withUrls = <P extends { key: string; width: number; height: number }>(p: P) => {
    const url = (size: number) => bucket.getPublicUrl(photoPath(weddingId, p.key, size)).data.publicUrl;
    const longSide = Math.max(p.width, p.height);
    const srcSet = PHOTO_SIZES.map((size) => `${url(size)} ${Math.max(1, Math.round((p.width * Math.min(size, longSide)) / longSide))}w`);
    // Ảnh gốc nhỏ thì vài cỡ trùng bề rộng; bỏ bớt để srcset hợp lệ.
    const unique = srcSet.filter((s, i) => srcSet.findIndex((x) => x.split(" ")[1] === s.split(" ")[1]) === i);
    return { ...p, src: url(960), srcSet: unique.join(", ") };
  };
  return {
    ...content,
    coverPhoto: content.coverPhoto && withUrls(content.coverPhoto),
    photos: content.photos.map(withUrls),
  };
}

export type PublicInvitation = { weddingId: string; slug: string; revision: number; templateId: string; content: WeddingContent } | "hidden" | null;

export async function findInvitation(rawSlug: string): Promise<PublicInvitation> {
  const slug = slugSchema.safeParse(rawSlug);
  if (!slug.success || !isSupabaseConfigured()) return null;
  const { data, error } = await createAdminClient().from("wedding_slugs").select(`weddings (${columns})`).eq("slug", slug.data).maybeSingle();
  if (error) throw new Error(`Đọc thiệp: ${error.message}`);
  if (!data) return null;
  const wedding = rowSchema.parse(data.weddings);
  if (wedding.revision === 0 || !wedding.slug || !wedding.template_id) return null;
  if (!wedding.is_visible) return "hidden";
  return { weddingId: wedding.id, slug: wedding.slug, revision: wedding.revision, templateId: wedding.template_id, content: withPhotoUrls(wedding.id, publishedContentSchema.parse(wedding.content)) };
}

export async function listPhotoKeys(weddingId: string): Promise<Set<string>> {
  const { data, error } = await createAdminClient().storage.from(BUCKET).list(weddingId, { limit: 1000 });
  if (error) throw new Error(`Đọc danh sách ảnh: ${error.message}`);
  return new Set(data.map((f) => f.name));
}

export type PhotoUpload = { key: string; targets: { size: number; url: string }[] };

export async function createPhotoUpload(weddingId: string): Promise<PhotoUpload> {
  const bucket = createAdminClient().storage.from(BUCKET);
  const key = crypto.randomUUID();
  const targets = await Promise.all(
    PHOTO_SIZES.map(async (size) => {
      const { data, error } = await bucket.createSignedUploadUrl(photoPath(weddingId, key, size));
      if (error) throw new Error(`Tạo link tải ảnh: ${error.message}`);
      return { size, url: data.signedUrl };
    }),
  );
  return { key, targets };
}

export async function deletePhotos(weddingId: string, keys: string[]) {
  if (keys.length === 0) return;
  const paths = keys.flatMap((key) => PHOTO_SIZES.map((size) => photoPath(weddingId, key, size)));
  const { error } = await createAdminClient().storage.from(BUCKET).remove(paths);
  if (error) throw new Error(`Xoá ảnh cũ: ${error.message}`);
}

const publishResult = z.array(z.object({ status: z.enum(["ok", "conflict", "slug_taken", "too_many_slugs", "not_found"]), revision: z.int() })).length(1);

export async function savePublished(input: { ownerId: string; baseRevision: number; slug: string; templateId: string; content: PublishedContent }) {
  const { data, error } = await createAdminClient().rpc("publish_invitation", {
    p_owner_id: input.ownerId,
    p_base_revision: input.baseRevision,
    p_slug: input.slug,
    p_template_id: input.templateId,
    p_content: input.content,
  });
  if (error) throw new Error(`Xuất bản: ${error.message}`);
  return publishResult.parse(data)[0]!;
}

export async function setVisible(ownerId: string, visible: boolean) {
  const { error } = await createAdminClient().from("weddings").update({ is_visible: visible }).eq("owner_id", ownerId);
  if (error) throw new Error(`Đổi trạng thái thiệp: ${error.message}`);
}

/** Đưa thiệp lên hoặc gỡ khỏi trang Các cặp đôi. */
export async function setListed(ownerId: string, listed: boolean) {
  const { error } = await createAdminClient().from("weddings").update({ listed_at: listed ? new Date().toISOString() : null }).eq("owner_id", ownerId).gt("revision", 0);
  if (error) throw new Error(`Đổi trang Các cặp đôi: ${error.message}`);
}
