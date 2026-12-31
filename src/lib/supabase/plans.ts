import "server-only";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { defaultOffers, mergeOffers, type PlanOffer, type PlanSetting } from "@/lib/plans";
import { createAdminClient } from "./admin";
import { isSupabaseConfigured } from "./config";

export const PLANS_TAG = "goi";

async function readSettings(): Promise<PlanSetting[]> {
  const { data, error } = await createAdminClient().from("plan_settings").select("plan_id, price, is_open");
  if (error) throw new Error(`Đọc giá gói: ${error.message}`);
  return z.array(z.object({ plan_id: z.string(), price: z.int(), is_open: z.boolean() })).parse(data);
}

/** Đọc thẳng cơ sở dữ liệu, dùng khi tính tiền. */
export const readOffers = async () => mergeOffers(await readSettings());

// Quản trị lưu thì xoá bản nhớ này. Chỉ nhớ lựa chọn của quản trị, chưa ghép giá mặc định trong code.
const cachedSettings = unstable_cache(readSettings, [`${PLANS_TAG}-lua-chon`], { tags: [PLANS_TAG], revalidate: 3600 });

/** Giá để hiển thị. Cơ sở dữ liệu hỏng thì dùng mặc định trong code, để trang chủ vẫn mở được. */
export async function getOffers(): Promise<PlanOffer[]> {
  if (!isSupabaseConfigured()) return defaultOffers;
  try {
    return mergeOffers(await cachedSettings());
  } catch (e) {
    console.error("Không đọc được giá gói, dùng mặc định", e);
    return defaultOffers;
  }
}
