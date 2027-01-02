"use server";

import type { StoredWedding } from "./repository";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { readBilling } from "@/features/billing/repository";
import { activeStudio, type Studio } from "@/features/studio/repository";
import { refreshCouples } from "@/features/couples/refresh";
import { overPlan, type PlanId, type Plans } from "@/lib/plans";
import { returnPath, signInHref } from "@/lib/sign-in";
import { slugSchema, suggestSlug } from "@/lib/slug";
import { readCatalog } from "@/lib/supabase/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { readProfile } from "@/lib/supabase/profile";
import { createSessionClient, RETURN_COOKIE } from "@/lib/supabase/session";
import { getPlans } from "@/lib/supabase/plans";
import type { User } from "@supabase/supabase-js";
import { currentUser, isAdmin } from "@/lib/supabase/user";
import { allPhotos, MAX_GIFTS, MAX_PHOTOS, publishedContentSchema, type WeddingContent } from "@/lib/wedding";
import { templates } from "@/templates";
import {
  createPhotoUpload, deletePhotos, findOwnedWedding, listPhotoKeys, listPublished, openWedding, removeWedding, savePublished, setListed, setVisible, withPhotoUrls,
  type PhotoUpload, type PublishedWedding,
} from "./repository";
import { removeAccount } from "./remove-account";

export type Account =
  | { state: "unavailable" }
  | { state: "signed-out" }
  | { state: "signed-in"; email: string; name: string; /** Ảnh đại diện Google */ photo: string | null; /** Chỉ để hiện lối vào; máy chủ vẫn tự kiểm tra quyền */ admin: boolean; /** Đã xuất bản, mới cập nhật đứng trước */ weddings: PublishedWedding[]; billing: { /** Studio đang hoạt động: mỗi thiệp mới dùng một lượt, không mua gói */ studio: { name: string; credits: number } | null; /** Gói dùng chung cho mọi thiệp của tài khoản */ plan: PlanId; /** Đã báo chuyển tiền, đang chờ Wedora kiểm tra */ waiting: boolean; plans: Plans } };

export async function getAccount(): Promise<Account> {
  if (!isSupabaseConfigured()) return { state: "unavailable" };
  const user = await currentUser();
  if (!user) return { state: "signed-out" };
  const [billing, plans, studio] = await Promise.all([readBilling(user.id), getPlans(), activeStudio(user.id)]);
  return {
    state: "signed-in",
    email: user.email ?? "",
    ...readProfile(user.user_metadata),
    admin: isAdmin(user),
    weddings: await listPublished(user.id),
    billing: { ...billing, ...(studio && { plan: "full" }), plans, studio: studio && { name: studio.name, credits: studio.credits } },
  };
}

export async function signInWithGoogle(next: unknown) {
  if (!isSupabaseConfigured()) redirect(signInHref(next));
  const origin = (await headers()).get("origin");
  if (!origin) redirect(signInHref(next, "1"));
  const { data, error } = await (await createSessionClient()).auth.signInWithOAuth({
    provider: "google",
    // Không có `prompt` thì Google tự dùng tài khoản sẵn trên trình duyệt, người dùng không đổi được.
    options: { redirectTo: `${origin}/auth/callback`, queryParams: { prompt: "select_account" } },
  });
  if (error || !data.url) redirect(signInHref(next, "1"));
  // Đặt lại mỗi lần bấm, nên lần đăng nhập bỏ dở trước đó không ảnh hưởng.
  (await cookies()).set(RETURN_COOKIE, returnPath(next), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 3600, path: "/" });
  redirect(data.url);
}

export async function signOut() {
  if (isSupabaseConfigured()) await (await createSessionClient()).auth.signOut({ scope: "local" });
}

const SIGNED_OUT = "Phiên đăng nhập đã hết. Hãy đăng nhập lại; nội dung của bạn vẫn còn trên máy này.";
const NOT_FOUND = "Không tìm thấy thiệp này trong tài khoản của bạn. Hãy tải lại trang rồi thử lại.";
type Failure = { ok: false; message: string };
/** Số thiệp tài khoản này tạo được, null là không giới hạn. */
const weddingLimit = async (user: User, studio: Studio | null) => (isAdmin(user) || (studio && studio.credits > 0) ? null : (await getPlans())[(await readBilling(user.id)).plan].weddings);
const publishedPhotos = (w: StoredWedding) => (w.revision > 0 ? publishedContentSchema.parse(w.content).photos.length : 0);
const NO_CREDIT = "Bạn đã dùng hết lượt tạo thiệp. Hãy mua thêm lượt ở trang Studio; nội dung vẫn giữ nguyên.";
const needPlan = (reasons: string[]) => `Thiệp có ${reasons.join(" và ")}, nhiều hơn gói đang có. Hãy nâng gói rồi xuất bản; nội dung vẫn giữ nguyên.`;

/** Mã ảnh nào đã có trên máy chủ, và link tải lên cho những ảnh còn thiếu. */
export async function preparePhotos(input: unknown, weddingId: unknown): Promise<Failure | { ok: true; existing: string[]; uploads: PhotoUpload[] }> {
  const user = await currentUser();
  if (!user) return { ok: false, message: SIGNED_OUT };
  const keys = z.array(z.uuid().nullable()).max(MAX_PHOTOS + MAX_GIFTS + 1).safeParse(input);
  if (!keys.success) return { ok: false, message: `Mỗi thiệp có tối đa một ảnh bìa, ${MAX_PHOTOS} ảnh cưới và ${MAX_GIFTS} ảnh QR.` };
  const studio = await activeStudio(user.id);
  const wedding = await openWedding(user.id, z.uuid().nullable().parse(weddingId), await weddingLimit(user, studio));
  // Không nhận ảnh vượt gói lên kho, kể cả khi thiệp chưa được xuất bản.
  const allowed = Math.max((await getPlans())[studio && studio.credits > 0 ? "full" : wedding.plan].photos, publishedPhotos(wedding));
  if (!isAdmin(user) && keys.data.length > allowed + MAX_GIFTS + 1) return { ok: false, message: needPlan([`${keys.data.length} ảnh`]) };
  const stored = await listPhotoKeys(wedding.id);
  const missing = keys.data.filter((k) => k === null || !stored.has(k));
  return { ok: true, existing: [...stored], uploads: await Promise.all(missing.map(() => createPhotoUpload(wedding.id))) };
}

const publishSchema = z.object({
  slug: slugSchema,
  templateId: z.string(),
  base: z.object({ weddingId: z.uuid(), revision: z.int().positive() }).nullable(),
  content: publishedContentSchema,
});

export type PublishResult =
  | { ok: true; weddingId: string; revision: number; slug: string }
  | (Failure & { reason?: "slug" | "conflict"; suggestion?: string });

export async function publish(input: unknown): Promise<PublishResult> {
  const user = await currentUser();
  if (!user) return { ok: false, message: SIGNED_OUT };

  const parsed = publishSchema.safeParse(input);
  if (!parsed.success) {
    const slugIssue = parsed.error.issues.find((i) => i.path[0] === "slug");
    return slugIssue ? { ok: false, reason: "slug", message: slugIssue.message } : { ok: false, message: "Có thông tin chưa hợp lệ. Hãy tải lại trang rồi thử lại." };
  }
  const { slug, templateId, base, content } = parsed.data;

  const template = templates.find((t) => t.id === templateId);
  if (!template) return { ok: false, message: "Mẫu này không còn nữa. Hãy chọn mẫu khác." };
  if (!content.groom.displayName.trim() || !content.bride.displayName.trim() || !content.date || content.events.length === 0) {
    return { ok: false, message: "Thiệp cần có tên hai bạn, ngày cưới và ít nhất một lễ." };
  }

  // Đã đủ số thiệp của gói thì `openWedding` trả lại thiệp đã có và người dùng bị hỏi ở bước dưới.
  const studio = isAdmin(user) ? null : await activeStudio(user.id);
  const wedding = await openWedding(user.id, base?.weddingId ?? null, await weddingLimit(user, studio));
  const conflict = { ok: false, reason: "conflict", message: "Tài khoản này đã có thiệp mới hơn bản trên máy này." } as const;
  if (wedding.revision > 0 && base?.weddingId !== wedding.id) return studio ? { ok: false, message: NO_CREDIT } : conflict;

  // Studio: thiệp mới luôn dùng một lượt; thiệp có từ trước khi thành studio chỉ dùng lượt khi vượt gói đang có.
  let credit = studio !== null && wedding.revision === 0 && !wedding.studio_id;
  if (!isAdmin(user)) {
    const plans = await getPlans();
    // Đọc thẳng cơ sở dữ liệu chứ không qua bản nhớ. Thứ đã có trong thiệp đã xuất bản thì vẫn cập nhật được sau khi mẫu chuyển sang trả phí hay gói giảm số ảnh.
    const templateFree = wedding.template_id === templateId || (await readCatalog()).some((t) => t.id === templateId && t.free);
    const over = (plan: PlanId) => overPlan({ ...plans[plan], photos: Math.max(plans[plan].photos, publishedPhotos(wedding)) }, { templateFree, templateName: template.name, photos: content.photos.length });
    if (studio && wedding.plan === "free" && over("free").length > 0) credit = true;
    if (credit && studio?.credits === 0) return { ok: false, message: NO_CREDIT };
    const reasons = over(credit && wedding.plan === "free" ? "full" : wedding.plan);
    if (reasons.length > 0) return { ok: false, message: needPlan(reasons) };
  }

  const stored = await listPhotoKeys(wedding.id);
  const used = new Set(allPhotos<{ key: string }>(content).map((p) => p.key));
  if ([...used].some((key) => !stored.has(key))) return { ok: false, message: "Có ảnh chưa tải lên xong. Hãy thử lại." };

  const result = await savePublished({ credit, ownerId: user.id, weddingId: wedding.id, baseRevision: wedding.revision > 0 ? (base?.revision ?? 0) : 0, slug, templateId, content });
  switch (result.status) {
    case "conflict":
      return conflict;
    case "slug_taken": {
      const suggestion = suggestSlug(content.bride.displayName, content.groom.displayName, content.date);
      return { ok: false, reason: "slug", message: "Cặp đôi khác đã dùng đường link này. Hãy chọn đường link khác.", suggestion: suggestion !== slug ? suggestion : "" };
    }
    case "too_many_slugs":
      return { ok: false, reason: "slug", message: "Thiệp này đã đổi đường link 10 lần. Hãy dùng lại một đường link cũ." };
    case "no_credit":
      return { ok: false, message: NO_CREDIT };
    case "not_found":
      return { ok: false, message: "Không tìm thấy đám cưới. Hãy tải lại trang rồi thử lại." };
  }

  if (wedding.listed_at) refreshCouples();
  // Thiệp đã lên mạng rồi; dọn ảnh cũ không thành thì lần xuất bản sau dọn tiếp.
  await deletePhotos(wedding.id, [...stored].filter((k) => !used.has(k))).catch((e: unknown) => console.error("Không dọn được ảnh cũ", e));
  return { ok: true, weddingId: wedding.id, revision: result.revision, slug };
}

export async function loadPublished(weddingId: unknown): Promise<Failure | { ok: true; templateId: string; content: WeddingContent; weddingId: string; revision: number }> {
  const user = await currentUser();
  if (!user) return { ok: false, message: SIGNED_OUT };
  const w = await findOwnedWedding(user.id, z.uuid().parse(weddingId));
  if (!w || w.revision === 0 || !w.template_id) return { ok: false, message: NOT_FOUND };
  return { ok: true, templateId: w.template_id, content: withPhotoUrls(w.id, publishedContentSchema.parse(w.content)), weddingId: w.id, revision: w.revision };
}

export async function changeVisibility(weddingId: unknown, visible: unknown): Promise<Failure | { ok: true }> {
  const user = await currentUser();
  if (!user) return { ok: false, message: SIGNED_OUT };
  const changed = await setVisible(user.id, z.uuid().parse(weddingId), z.boolean().parse(visible));
  refreshCouples();
  return changed ? { ok: true } : { ok: false, message: NOT_FOUND };
}

export async function changeListing(weddingId: unknown, listed: unknown): Promise<Failure | { ok: true }> {
  const user = await currentUser();
  if (!user) return { ok: false, message: SIGNED_OUT };
  const changed = await setListed(user.id, z.uuid().parse(weddingId), z.boolean().parse(listed));
  refreshCouples();
  return changed ? { ok: true } : { ok: false, message: NOT_FOUND };
}

export async function deleteWedding(weddingId: unknown): Promise<Failure | { ok: true }> {
  const user = await currentUser();
  if (!user) return { ok: false, message: SIGNED_OUT };
  try {
    return (await removeWedding(user.id, z.uuid().parse(weddingId))) ? { ok: true } : { ok: false, message: NOT_FOUND };
  } finally {
    // Hỏng giữa chừng thì thiệp cũng đã được ẩn rồi.
    refreshCouples();
  }
}

/** Người dùng tự xoá tài khoản của mình. Lấy mã từ phiên đăng nhập, không nhận từ trình duyệt. */
export async function deleteAccount(): Promise<Failure | { ok: true }> {
  const user = await currentUser();
  if (!user) return { ok: false, message: SIGNED_OUT };
  // Để lúc nào cũng còn ít nhất một quản trị vào được.
  if (isAdmin(user)) return { ok: false, message: "Tài khoản này đang có quyền quản trị. Hãy nhờ quản trị khác bỏ quyền trước rồi xoá." };
  try {
    await removeAccount(user.id);
  } finally {
    refreshCouples();
  }
  await signOut();
  return { ok: true };
}
