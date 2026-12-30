import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { returnPath, signInHref } from "@/lib/sign-in";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSessionClient, RETURN_COOKIE } from "@/lib/supabase/session";

const go = (path: string) => new Response(null, { status: 303, headers: { Location: path } });

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  // Nơi về lấy từ cookie do máy chủ đặt lúc bấm đăng nhập, không nhận từ URL.
  const store = await cookies();
  const next = returnPath(store.get(RETURN_COOKIE)?.value);
  store.delete(RETURN_COOKIE);
  // Tài khoản bị khoá: Supabase báo ngay trên URL quay về, hoặc lúc đổi mã lấy phiên.
  if (request.nextUrl.searchParams.get("error_code") === "user_banned") return go(signInHref(next, "khoa"));
  if (!code || !isSupabaseConfigured()) return go(signInHref(next, "1"));
  const { error } = await (await createSessionClient()).auth.exchangeCodeForSession(code);
  if (error) return go(signInHref(next, error.code === "user_banned" ? "khoa" : "1"));
  return go(next);
}
