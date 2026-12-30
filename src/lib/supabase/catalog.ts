import "server-only";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { mergeCatalog, type CatalogItem, type TemplateSetting } from "@/templates/catalog";
import { createAdminClient } from "./admin";
import { isSupabaseConfigured } from "./config";

export const CATALOG_TAG = "mau-thiep";

const rowsSchema = z.array(z.object({ template_id: z.string(), is_visible: z.boolean(), is_free: z.boolean(), position: z.int() }));

async function readSettings(): Promise<TemplateSetting[]> {
  const { data, error } = await createAdminClient().from("template_settings").select("template_id, is_visible, is_free, position");
  if (error) throw new Error(`Đọc danh mục mẫu: ${error.message}`);
  return rowsSchema.parse(data);
}

/** Đọc thẳng cơ sở dữ liệu, dùng khi cần đúng ngay lúc này như kiểm tra gói lúc xuất bản. */
export const readCatalog = async (): Promise<CatalogItem[]> => mergeCatalog(await readSettings());

// Trang chủ, kho mẫu và trình sửa được dựng sẵn; quản trị lưu thì xoá bản nhớ này. Đọc lại mỗi giờ để tự sửa nếu có lần đọc hỏng.
// Chỉ nhớ lựa chọn của quản trị, chưa ghép với mẫu trong code: bản nhớ sống qua các lần triển khai, ghép sẵn thì mẫu mới không hiện.
const cachedSettings = unstable_cache(readSettings, [`${CATALOG_TAG}-lua-chon`], { tags: [CATALOG_TAG], revalidate: 3600 });

/** Danh mục để hiển thị. Cơ sở dữ liệu hỏng thì dùng mặc định trong code, để trang chủ vẫn mở được. */
export async function getCatalog(): Promise<CatalogItem[]> {
  if (!isSupabaseConfigured()) return mergeCatalog([]);
  try {
    return mergeCatalog(await cachedSettings());
  } catch (e) {
    console.error("Không đọc được danh mục mẫu, dùng mặc định", e);
    return mergeCatalog([]);
  }
}
