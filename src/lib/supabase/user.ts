import "server-only";
import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "./config";
import { createSessionClient } from "./session";

/** Trả về người dùng đã được máy chủ Supabase xác nhận, không chỉ tin vào cookie. */
export async function currentUser() {
  if (!isSupabaseConfigured()) return null;
  const { data } = await (await createSessionClient()).auth.getUser();
  return data.user;
}

/**
 * Quyền quản trị Wedora nằm trong `app_metadata`, chỉ khoá bí mật của máy chủ ghi được.
 * Không dùng `user_metadata`, vì người dùng tự sửa được phần đó.
 */
export const isAdmin = (user: User) => user.app_metadata.role === "admin";
