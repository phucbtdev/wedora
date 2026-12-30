import { listPublished } from "@/features/publish/repository";
import { guestsHref } from "@/features/publish/weddings";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { currentUser } from "@/lib/supabase/user";

/** Số tin mới cho thông báo trên máy (`public/sw.js`). Chỉ trả về số lượng của chính người đang đăng nhập. */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  const user = isSupabaseConfigured() ? await currentUser() : null;
  if (!user) return Response.json({ answers: 0, wishes: 0, url: "/khach-moi" }, { headers });
  const weddings = await listPublished(user.id);
  const sum = (kind: "answers" | "wishes") => weddings.reduce((n, w) => n + w.news[kind], 0);
  return Response.json({ answers: sum("answers"), wishes: sum("wishes"), url: guestsHref({ weddings }) }, { headers });
}
