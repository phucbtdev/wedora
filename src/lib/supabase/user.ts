import "server-only";
import { isSupabaseConfigured } from "./config";
import { createSessionClient } from "./session";

/** Trả về người dùng đã được máy chủ Supabase xác nhận, không chỉ tin vào cookie. */
export async function currentUser() {
  if (!isSupabaseConfigured()) return null;
  const { data } = await (await createSessionClient()).auth.getUser();
  return data.user;
}
