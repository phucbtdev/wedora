import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { readCatalog } from "@/lib/supabase/catalog";
import type { toSettings } from "./template-settings";

// Mọi hàm ở đây bỏ qua Row Level Security: chỉ gọi sau khi đã kiểm tra quyền quản trị.

/** Danh mục mẫu kèm số thiệp đã xuất bản đang dùng từng mẫu. */
export async function readTemplates() {
  return Promise.all(
    (await readCatalog()).map(async (t) => {
      const { count, error } = await createAdminClient().from("weddings").select("id", { count: "exact", head: true }).gt("revision", 0).eq("template_id", t.id);
      if (error) throw new Error(`Đếm thiệp theo mẫu: ${error.message}`);
      return { ...t, weddings: count ?? 0 };
    }),
  );
}
export type TemplateItem = Awaited<ReturnType<typeof readTemplates>>[number];

export async function writeTemplates(settings: ReturnType<typeof toSettings>) {
  const updated_at = new Date().toISOString();
  const { error } = await createAdminClient().from("template_settings").upsert(settings.map((s) => ({ ...s, updated_at })));
  if (error) throw new Error(`Lưu danh mục mẫu: ${error.message}`);
}
