import "server-only";
import { z } from "zod";
import { withPhotoUrls } from "@/features/publish/repository";
import { pageOf } from "@/lib/paginate";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { publishedContentSchema, type WeddingContent } from "@/lib/wedding";

const PAGE_SIZE = 12;
const rowSchema = z.object({ id: z.uuid(), slug: z.string(), template_id: z.string(), content: publishedContentSchema });

/** Chỉ dùng `content` để vẽ bìa ở máy chủ, không gửi cả nội dung về trình duyệt. */
export type Couple = { slug: string; templateId: string; content: WeddingContent };

/** Các cặp đôi đã tự bật hiện thiệp, mới bật đứng trước. Thiệp đang tạm ẩn hoặc bị khoá thì không có trong danh sách. */
export async function listCouples(requestedPage: string | undefined) {
  if (!isSupabaseConfigured()) return { total: 0, page: 1, pages: 1, couples: [] };
  const listed = <T extends string>(columns: T, options?: { count: "exact"; head: true }) =>
    createAdminClient().from("weddings").select(columns, options).not("listed_at", "is", null).eq("is_visible", true).is("locked_at", null).gt("revision", 0);

  const { count, error: countError } = await listed("id", { count: "exact", head: true });
  if (countError) throw new Error(`Đếm cặp đôi: ${countError.message}`);
  const total = count ?? 0;
  const { page, pages, start } = pageOf(total, requestedPage, PAGE_SIZE);
  const { data, error } = await listed("id, slug, template_id, content").order("listed_at", { ascending: false }).order("id").range(start, start + PAGE_SIZE - 1);
  if (error) throw new Error(`Đọc danh sách cặp đôi: ${error.message}`);

  const couples = data.flatMap((row): Couple[] => {
    // Một thiệp hỏng không được làm mất cả trang.
    const parsed = rowSchema.safeParse(row);
    if (!parsed.success) {
      console.error("Bỏ qua một thiệp không đọc được ở trang Các cặp đôi");
      return [];
    }
    const { id, slug, template_id: templateId, content } = parsed.data;
    return [{ slug, templateId, content: withPhotoUrls(id, content) }];
  });
  return { total, page, pages, couples };
}
