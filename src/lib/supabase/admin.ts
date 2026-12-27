import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseConfig } from "./config";

/** Quyền cao nhất, bỏ qua Row Level Security. Nơi gọi phải tự kiểm tra người dùng trước. */
export function createAdminClient() {
  const { url, secretKey } = supabaseConfig();
  return createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
