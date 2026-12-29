import "server-only";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { mergeCatalog, type CatalogItem } from "@/templates/catalog";
import { createAdminClient } from "./admin";
import { isSupabaseConfigured } from "./config";

export const CATALOG_TAG = "mau-thiep";

const rowsSchema = z.array(z.object({ template_id: z.string(), is_visible: z.boolean(), is_free: z.boolean(), position: z.int() }));

/** Đọc thẳng cơ sở dữ liệu, dùng khi cần đúng ngay lúc này như kiểm tra gói lúc xuất bản. */
export async function readCatalog(): Promise<CatalogItem[]> {
  const { data, error } = await createAdminClient().from("template_settings").select("template_id, is_visible, is_free, position");
  if (error) throw new Error(`Đọc danh mục mẫu: ${error.message}`);
  return mergeCatalog(rowsSchema.parse(data));
}

// Trang chủ, kho mẫu và trình sửa được dựng sẵn; quản trị lưu thì xoá bản nhớ này. Đọc lại mỗi giờ để tự sửa nếu có lần đọc hỏng.
const cachedCatalog = unstable_cache(readCatalog, [CATALOG_TAG], { tags: [CATALOG_TAG], revalidate: 3600 });

/** Danh mục để hiển thị. Cơ sở dữ liệu hỏng thì dùng mặc định trong code, để trang chủ vẫn mở được. */
export async function getCatalog(): Promise<CatalogItem[]> {
  if (!isSupabaseConfigured()) return mergeCatalog([]);
  try {
    return await cachedCatalog();
  } catch (e) {
    console.error("Không đọc được danh mục mẫu, dùng mặc định", e);
    return mergeCatalog([]);
  }
}
