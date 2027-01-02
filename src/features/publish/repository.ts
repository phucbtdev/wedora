import "server-only";
import { z } from "zod";
import { slugSchema } from "@/lib/slug";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPlans } from "@/lib/supabase/plans";
import { planIds, type PlanId } from "@/lib/plans";
import { reasonLabel } from "@/lib/report-reasons";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { publishedContentSchema, type PublishedContent, type WeddingContent } from "@/lib/wedding";

const BUCKET = "photos";
export const PHOTO_SIZES = [480, 960, 1600] as const;

const photoPath = (weddingId: string, key: string, size: number) => `${weddingId}/${key}/${size}.jpg`;

const rowSchema = z.object({
  id: z.uuid(),
  owner_id: z.uuid(),
  studio_id: z.uuid().nullable(),
  revision: z.int(),
  slug: z.string().nullable(),
  template_id: z.string().nullable(),
  content: z.unknown(),
  is_visible: z.boolean(),
  listed_at: z.string().nullable(),
  locked_reason: z.string().nullable(),
  plan: z.enum(planIds),
  hide_credit: z.boolean(),
});
const columns = "id, owner_id, studio_id, revision, slug, template_id, content, is_visible, listed_at, locked_reason, plan, hide_credit";

export type StoredWedding = z.infer<typeof rowSchema>;

/** Đám cưới của đúng tài khoản này. Không truyền mã thì lấy thiệp mới cập nhật nhất. */
export async function findOwnedWedding(ownerId: string, weddingId?: string | null): Promise<StoredWedding | null> {
  let query = createAdminClient().from("weddings").select(columns).eq("owner_id", ownerId);
  if (weddingId) query = query.eq("id", weddingId);
  const { data, error } = await query.order("updated_at", { ascending: false, nullsFirst: false }).limit(1).maybeSingle();
  if (error) throw new Error(`Đọc đám cưới: ${error.message}`);
  return data ? rowSchema.parse(data) : null;
}

/** Một thiệp đã xuất bản, đủ để hiện trong danh sách mà không tải cả nội dung. */
export type PublishedWedding = { weddingId: string; revision: number; slug: string; /** Khách đang xem được: không tự ẩn và không bị khoá */ visible: boolean; /** Lý do Wedora khoá thiệp, trống khi không bị khoá */ locked: string; /** Đang hiện trên trang Các cặp đôi */ listed: boolean; couple: string; templateId: string; /** YYYY-MM-DD, trống khi chưa có */ date: string; updatedAt: string; /** Số câu trả lời của khách */ responses: number; /** Câu trả lời và lời chúc chưa xem */ news: News; plan: PlanId; planName: string; /** Số ảnh album đang xuất bản */ photos: number; /** Studio này đã dùng lượt cho thiệp và còn giữ thiệp */ studio: boolean };
export type News = { answers: number; wishes: number };

const summarySchema = rowSchema.omit({ content: true }).extend({
  slug: z.string(), template_id: z.string(), updated_at: z.string(), groom: z.string().nullable(), bride: z.string().nullable(), date: z.string().nullable(), photos: z.array(z.unknown()).nullable(),
  rsvps: z.array(z.object({ count: z.int() })),
});
const LIST_PAGE = 1000;

/** Mọi thiệp đã xuất bản của tài khoản, mới cập nhật đứng trước. */
export async function listPublished(ownerId: string): Promise<PublishedWedding[]> {
  const [news, plans] = [readNews(ownerId), getPlans()];
  const rows: unknown[] = [];
  // Supabase trả tối đa 1.000 dòng mỗi lần, mà tài khoản quản trị không giới hạn số thiệp.
  for (let from = 0; ; from += LIST_PAGE) {
    const { data, error } = await createAdminClient()
      .from("weddings")
      .select("id, owner_id, studio_id, revision, slug, template_id, is_visible, listed_at, locked_reason, plan, hide_credit, updated_at, groom:content->groom->>displayName, bride:content->bride->>displayName, date:content->>date, photos:content->photos, rsvps(count)")
      .is("rsvps.deleted_at", null)
      .eq("owner_id", ownerId)
      .gt("revision", 0)
      .order("updated_at", { ascending: false })
      .order("id")
      .range(from, from + LIST_PAGE - 1);
    if (error) throw new Error(`Đọc danh sách thiệp: ${error.message}`);
    rows.push(...data);
    if (data.length < LIST_PAGE) break;
  }
  const [fresh, planOf] = await Promise.all([news, plans]);
  return z.array(summarySchema).parse(rows).map((w) => ({
    weddingId: w.id, revision: w.revision, slug: w.slug, visible: w.is_visible && !w.locked_reason, locked: w.locked_reason ? reasonLabel(w.locked_reason) : "", listed: w.listed_at !== null,
    couple: [w.groom, w.bride].filter(Boolean).join(" & "), templateId: w.template_id, date: w.date ?? "", updatedAt: w.updated_at, responses: w.rsvps[0]?.count ?? 0, plan: w.plan, planName: planOf[w.plan].name, photos: w.photos?.length ?? 0, studio: w.studio_id === ownerId,
    news: fresh.get(w.id) ?? { answers: 0, wishes: 0 },
  }));
}

const newsSchema = z.array(z.object({ wedding_id: z.uuid(), answers: z.int(), wishes: z.int() }));

/** Không bao giờ ném lỗi: thiếu số báo thì người dùng vẫn cần đăng nhập và sửa thiệp được. */
async function readNews(ownerId: string): Promise<Map<string, News>> {
  const { data, error } = await createAdminClient().rpc("wedding_news", { p_owner_id: ownerId });
  if (error) console.error("Không đọc được số tin mới", error.code);
  const rows = newsSchema.safeParse(data);
  return new Map(rows.success ? rows.data.map(({ wedding_id, answers, wishes }) => [wedding_id, { answers, wishes }]) : []);
}

/**
 * Đám cưới để ghi vào. Đúng mã của tài khoản thì dùng đám cưới đó. Không thì tạo mới; tài khoản đã đủ số thiệp
 * của gói sẽ nhận lại thiệp mới nhất, và nơi gọi phải hỏi trước khi ghi đè. `limit` là null khi không giới hạn.
 */
export async function openWedding(ownerId: string, weddingId: string | null, limit: number | null): Promise<StoredWedding> {
  const owned = weddingId && (await findOwnedWedding(ownerId, weddingId));
  if (owned) return owned;
  const { data, error } = await createAdminClient().rpc("open_wedding", { p_owner_id: ownerId, p_limit: limit });
  if (error) throw new Error(`Tạo đám cưới: ${error.message}`);
  const wedding = await findOwnedWedding(ownerId, z.uuid().parse(data));
  if (!wedding) throw new Error("Không tạo được đám cưới");
  return wedding;
}

/** Ghép địa chỉ ảnh vào nội dung đã lưu. */
export function withPhotoUrls(weddingId: string, content: PublishedContent): WeddingContent {
  const bucket = createAdminClient().storage.from(BUCKET);
  const address = (key: string, size: number) => bucket.getPublicUrl(photoPath(weddingId, key, size)).data.publicUrl;
  const withUrls = <P extends { key: string; width: number; height: number }>(p: P) => {
    const url = (size: number) => address(p.key, size);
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
    // Mã QR luôn dùng cỡ lớn nhất: khách lưu ảnh về quét, bản nhỏ có thể không đọc được.
    gifts: content.gifts.map((g) => ({ ...g, qr: g.qr && { ...g.qr, src: address(g.qr.key, 1600) } })),
  };
}

export type PublicInvitation = { weddingId: string; slug: string; revision: number; templateId: string; content: WeddingContent; /** Hiện dòng "Tạo bằng Wedora" */ credit: boolean } | "hidden" | "locked" | null;

/** `review`: quản trị xem lại thiệp đang bị khoá. Nơi gọi phải kiểm tra quyền trước. */
export async function findInvitation(rawSlug: string, review = false): Promise<PublicInvitation> {
  const slug = slugSchema.safeParse(rawSlug);
  if (!slug.success || !isSupabaseConfigured()) return null;
  const { data, error } = await createAdminClient().from("wedding_slugs").select(`weddings (${columns})`).eq("slug", slug.data).maybeSingle();
  if (error) throw new Error(`Đọc thiệp: ${error.message}`);
  if (!data) return null;
  const wedding = rowSchema.parse(data.weddings);
  if (wedding.revision === 0 || !wedding.slug || !wedding.template_id) return null;
  if (wedding.locked_reason && !review) return "locked";
  if (!wedding.is_visible && !review) return "hidden";
  return { weddingId: wedding.id, slug: wedding.slug, revision: wedding.revision, templateId: wedding.template_id, credit: !wedding.hide_credit, content: withPhotoUrls(wedding.id, publishedContentSchema.parse(wedding.content)) };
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

const publishResult = z.array(z.object({ status: z.enum(["ok", "conflict", "slug_taken", "too_many_slugs", "not_found", "no_credit"]), revision: z.int() })).length(1);

/** `credit`: studio xuất bản thiệp mới, trừ một lượt trong cùng thao tác. */
export async function savePublished(input: { credit: boolean; ownerId: string; weddingId: string; baseRevision: number; slug: string; templateId: string; content: PublishedContent }) {
  const { data, error } = await createAdminClient().rpc(input.credit ? "publish_with_credit" : "publish_invitation", {
    p_owner_id: input.ownerId,
    p_wedding_id: input.weddingId,
    p_base_revision: input.baseRevision,
    p_slug: input.slug,
    p_template_id: input.templateId,
    p_content: input.content,
  });
  if (error) throw new Error(`Xuất bản: ${error.message}`);
  return publishResult.parse(data)[0]!;
}

/** Đổi một đám cưới đã xuất bản của tài khoản này. Trả về false khi không có đám cưới đó. */
async function change(ownerId: string, weddingId: string, values: { is_visible: boolean } | { listed_at: string | null }) {
  const { data, error } = await createAdminClient().from("weddings").update(values).eq("owner_id", ownerId).eq("id", weddingId).gt("revision", 0).select("id");
  if (error) throw new Error(`Đổi trạng thái thiệp: ${error.message}`);
  return data.length > 0;
}

export const setVisible = (ownerId: string, weddingId: string, visible: boolean) => change(ownerId, weddingId, { is_visible: visible });

/** Đưa thiệp lên hoặc gỡ khỏi trang Các cặp đôi. */
export const setListed = (ownerId: string, weddingId: string, listed: boolean) => change(ownerId, weddingId, { listed_at: listed ? new Date().toISOString() : null });

/** Xoá đám cưới của tài khoản này; đường link và câu trả lời của khách mất theo. Trả về false khi không có đám cưới đó. */
export async function removeWedding(ownerId: string, weddingId: string) {
  // Ẩn trước, xoá ảnh, rồi mới xoá đám cưới: hỏng giữa chừng thì khách không thấy thiệp vỡ, và bấm lại là xoá tiếp được.
  // Xoá đám cưới trước mà ảnh lỗi thì ảnh riêng tư nằm lại trên mạng, không còn ai xoá được.
  if (!(await setVisible(ownerId, weddingId, false))) return false;
  await deletePhotos(weddingId, [...(await listPhotoKeys(weddingId))]);
  const { error } = await createAdminClient().from("weddings").delete().eq("owner_id", ownerId).eq("id", weddingId);
  if (error) throw new Error(`Xoá đám cưới: ${error.message}`);
  return true;
}
