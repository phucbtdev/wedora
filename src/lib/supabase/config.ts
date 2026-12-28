import "server-only";
import { z } from "zod";

const schema = z.object({ url: z.url(), publishableKey: z.string().min(1), secretKey: z.string().min(1) });

const read = () =>
  schema.safeParse({
    url: process.env.SUPABASE_URL,
    publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY,
    secretKey: process.env.SUPABASE_SECRET_KEY,
  });

/** Chưa điền khoá thì trang chủ và trình sửa vẫn chạy, chỉ phần xuất bản báo chưa mở. */
export const isSupabaseConfigured = () => read().success;

export function supabaseConfig() {
  const config = read();
  if (!config.success) throw new Error("Thiếu SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY hoặc SUPABASE_SECRET_KEY");
  return config.data;
}
