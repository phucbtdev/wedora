import "server-only";
import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "./config";
import { createSessionClient } from "./session";

/** Trả về người dùng đã được máy chủ Supabase xác nhận, không chỉ tin vào cookie. */
export async function currentUser() {
  if (!isSupabaseConfigured()) return null;
  const { data } = await (await createSessionClient()).auth.getUser();
  // Khoá tài khoản chỉ chặn lần đăng nhập sau; phiên đang mở phải tự chặn ở đây.
  return data.user && !isLocked(data.user) ? data.user : null;
}

export const isLocked = (user: User) => user.banned_until !== undefined && user.banned_until !== null && Date.parse(user.banned_until) > Date.now();

/**
 * Quyền quản trị Wedora nằm trong `app_metadata`, chỉ khoá bí mật của máy chủ ghi được.
 * Không dùng `user_metadata`, vì người dùng tự sửa được phần đó.
 */
export const isAdmin = (user: User) => user.app_metadata.role === "admin";
