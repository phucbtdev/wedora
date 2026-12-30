import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { WISH_PAGE, type PublicWish, type Wish } from "./limits";

const table = () => createAdminClient().from("wishes");
const publicSchema = z.object({ id: z.uuid(), author: z.string(), message: z.string() });
const rowSchema = publicSchema
  .extend({ created_at: z.string(), approved_at: z.string().nullable() })
  .transform((r): Wish => ({ id: r.id, author: r.author, message: r.message, shown: r.approved_at !== null, createdAt: r.created_at }));

export async function saveWish(weddingId: string, clientHash: string, wish: PublicWish) {
  const { data, error } = await createAdminClient().rpc("submit_wish", { p_wedding_id: weddingId, p_id: wish.id, p_client_hash: clientHash, p_author: wish.author, p_message: wish.message });
  if (error) throw new Error(`Lưu lời chúc: ${error.code}`);
  return z.enum(["shown", "waiting", "rate_limited", "full", "not_found"]).parse(data);
}

/** Lời chúc đã duyệt, mới nhất trước. Chỉ trả về phần khách được thấy. */
export async function listShownWishes(weddingId: string, from = 0): Promise<{ wishes: PublicWish[]; more: boolean }> {
  // Lấy dư một lời để biết còn nữa hay không.
  const { data, error } = await table().select("id, author, message").eq("wedding_id", weddingId).not("approved_at", "is", null).is("deleted_at", null)
    .order("created_at", { ascending: false }).order("id").range(from, from + WISH_PAGE);
  if (error) throw new Error(`Đọc lời chúc: ${error.code}`);
  return { wishes: z.array(publicSchema).parse(data.slice(0, WISH_PAGE)), more: data.length > WISH_PAGE };
}

const PAGE = 1000;

/** Mọi lời chúc và cách duyệt, cho trang của cặp đôi. */
export async function readWishes(weddingId: string): Promise<{ wishes: Wish[]; auto: boolean }> {
  const setting = await createAdminClient().from("weddings").select("wishes_auto").eq("id", weddingId).single();
  if (setting.error) throw new Error(`Đọc cách duyệt lời chúc: ${setting.error.code}`);
  const rows: unknown[] = [];
  // Supabase trả tối đa 1.000 dòng mỗi lần.
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await table().select("id, author, message, created_at, approved_at").eq("wedding_id", weddingId).is("deleted_at", null)
      .order("created_at", { ascending: false }).order("id").range(from, from + PAGE - 1);
    if (error) throw new Error(`Đọc lời chúc: ${error.code}`);
    rows.push(...data);
    if (data.length < PAGE) return { wishes: z.array(rowSchema).parse(rows), auto: z.boolean().parse(setting.data.wishes_auto) };
  }
}

export async function setShown(weddingId: string, ids: string[], shown: boolean) {
  // Chia nhỏ vì danh sách mã nằm trên địa chỉ của yêu cầu, dài quá sẽ bị từ chối.
  for (let i = 0; i < ids.length; i += 100) {
    const { error } = await table().update({ approved_at: shown ? new Date().toISOString() : null }).eq("wedding_id", weddingId).in("id", ids.slice(i, i + 100));
    if (error) throw new Error(`Duyệt lời chúc: ${error.code}`);
  }
}

export async function setDeleted(weddingId: string, id: string, deleted: boolean) {
  const { error } = await table().update({ deleted_at: deleted ? new Date().toISOString() : null }).eq("wedding_id", weddingId).eq("id", id);
  if (error) throw new Error(`Xoá lời chúc: ${error.code}`);
  // Quá thời gian hoàn tác thì xoá hẳn, không giữ dữ liệu của khách lâu hơn cần thiết.
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const purge = await table().delete().eq("wedding_id", weddingId).lt("deleted_at", dayAgo);
  if (purge.error) console.error("Không dọn được lời chúc đã xoá", purge.error.code);
}

export async function setAuto(weddingId: string, auto: boolean) {
  const { error } = await createAdminClient().from("weddings").update({ wishes_auto: auto }).eq("id", weddingId);
  if (error) throw new Error(`Đổi cách duyệt lời chúc: ${error.code}`);
}
