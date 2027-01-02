import "server-only";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { defaultPlans, mergePlans, type Plans, type PlanSetting } from "@/lib/plans";
import { createAdminClient } from "./admin";
import { isSupabaseConfigured } from "./config";

export const PLANS_TAG = "goi";

const rows = z.array(z.object({ plan_id: z.string(), price: z.int(), is_open: z.boolean(), name: z.string().nullable(), note: z.string().nullable(), weddings: z.int().nullable(), photos: z.int().nullable(), guests: z.int().nullable(), months: z.int().nullable(), perks: z.array(z.string()).nullable() }));

async function readSettings(): Promise<PlanSetting[]> {
  const { data, error } = await createAdminClient().from("plan_settings").select("plan_id, price, is_open, name, note, weddings, photos, guests, months, perks");
  if (error) throw new Error(`Đọc thông tin gói: ${error.message}`);
  return rows.parse(data);
}

/** Đọc thẳng cơ sở dữ liệu, dùng khi tính tiền và khi quản trị sửa. */
export const readPlans = async () => mergePlans(await readSettings());

// Quản trị lưu thì xoá bản nhớ này. Chỉ nhớ lựa chọn của quản trị, chưa ghép giá trị mặc định trong code.
const cachedSettings = unstable_cache(readSettings, [`${PLANS_TAG}-thong-tin`], { tags: [PLANS_TAG], revalidate: 3600 });

/** Các gói để hiển thị và kiểm tra giới hạn. Cơ sở dữ liệu hỏng thì dùng mặc định trong code, để trang chủ vẫn mở được. */
export async function getPlans(): Promise<Plans> {
  if (!isSupabaseConfigured()) return defaultPlans;
  try {
    return mergePlans(await cachedSettings());
  } catch (e) {
    console.error("Không đọc được thông tin gói, dùng mặc định", e);
    return defaultPlans;
  }
}
