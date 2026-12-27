import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import type { RsvpAnswer, RsvpResponse } from "./schema";

export async function saveRsvp(weddingId: string, clientHash: string, answer: RsvpAnswer) {
  const { data, error } = await createAdminClient().rpc("submit_rsvp", {
    p_wedding_id: weddingId,
    p_id: answer.id,
    p_client_hash: clientHash,
    p_guest_name: answer.guestName,
    p_side: answer.side,
    p_attending: answer.attending,
    p_event_ids: answer.attending ? answer.eventIds : [],
    p_party_size: answer.attending ? answer.partySize : 0,
    p_note: answer.note,
  });
  if (error) throw new Error(`Lưu câu trả lời: ${error.code}`);
  return z.enum(["ok", "rate_limited", "full", "not_found"]).parse(data);
}

const rowSchema = z
  .object({
    id: z.uuid(), guest_name: z.string(), side: z.enum(["groom", "bride"]), attending: z.boolean(),
    event_ids: z.array(z.string()), party_size: z.int(), note: z.string(), created_at: z.string(), updated_at: z.string(),
  })
  .transform((r): RsvpResponse => ({
    id: r.id, guestName: r.guest_name, side: r.side, attending: r.attending, eventIds: r.event_ids,
    partySize: r.party_size, note: r.note, createdAt: r.created_at, updatedAt: r.updated_at,
  }));

const PAGE = 1000;

export async function listRsvps(weddingId: string): Promise<RsvpResponse[]> {
  const rows: unknown[] = [];
  // Supabase trả tối đa 1.000 dòng mỗi lần; thiếu trang sau thì tổng số khách sẽ sai mà không ai biết.
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await createAdminClient()
      .from("rsvps")
      .select("id, guest_name, side, attending, event_ids, party_size, note, created_at, updated_at")
      .eq("wedding_id", weddingId)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`Đọc câu trả lời: ${error.code}`);
    rows.push(...data);
    if (data.length < PAGE) return z.array(rowSchema).parse(rows);
  }
}

export async function setRsvpDeleted(weddingId: string, id: string, deleted: boolean) {
  const rsvps = createAdminClient().from("rsvps");
  const { error } = await rsvps.update({ deleted_at: deleted ? new Date().toISOString() : null }).eq("wedding_id", weddingId).eq("id", id);
  if (error) throw new Error(`Xoá câu trả lời: ${error.code}`);
  // Quá thời gian hoàn tác thì xoá hẳn, không giữ dữ liệu của khách lâu hơn cần thiết.
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const purge = await createAdminClient().from("rsvps").delete().eq("wedding_id", weddingId).lt("deleted_at", dayAgo);
  if (purge.error) console.error("Không dọn được câu trả lời đã xoá", purge.error.code);
}
