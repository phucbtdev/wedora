import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseConfig } from "./config";

/** Nhớ nơi quay lại trong lúc người dùng sang Google. */
export const RETURN_COOKIE = "wedora-ve-lai";

/**
 * Phiên đăng nhập, đọc và ghi qua cookie. Chỉ dùng trong server action và route handler,
 * vì chỉ ở đó mới ghi được cookie khi phiên cần làm mới.
 */
export async function createSessionClient() {
  const { url, publishableKey } = supabaseConfig();
  const store = await cookies();
  return createServerClient(url, publishableKey, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => list.forEach(({ name, value, options }) => store.set(name, value, options)),
    },
  });
}
