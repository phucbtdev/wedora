import type { NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/session";

// Đích đến cố định, không nhận từ URL, để link đăng nhập không bị lợi dụng dẫn sang trang khác.
const go = (path: string) => new Response(null, { status: 303, headers: { Location: path } });

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code || !isSupabaseConfigured()) return go("/dang-nhap?loi=1");
  const { error } = await (await createSessionClient()).auth.exchangeCodeForSession(code);
  return go(error ? "/dang-nhap?loi=1" : "/tao-thiep?xuat-ban=1");
}
