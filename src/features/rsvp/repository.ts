import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import type { RsvpAnswer, RsvpReply, RsvpResponse } from "./schema";

export async function saveRsvp(weddingId: string, clientHash: string, answer: RsvpAnswer) {
  const { data, error } = await createAdminClient().rpc("submit_rsvp", {
    p_wedding_id: weddingId,
    p_id: answer.id,
    p_client_hash: clientHash,
    p_guest_name: answer.guestName,
    p_side: answer.side,
    ...replyFields(answer),
  });
  if (error) throw new Error(`Lưu câu trả lời: ${error.code}`);
  return z.enum(["ok", "rate_limited", "full", "not_found"]).parse(data);
}

const replyFields = (r: RsvpReply) => ({ p_attending: r.attending, p_event_ids: r.attending ? r.eventIds : [], p_party_size: r.attending ? r.partySize : 0, p_note: r.note });

/** Câu trả lời của khách trong danh sách. `clientHash` null khi cặp đôi ghi giúp. */
export async function saveGuestRsvp(weddingId: string, guestId: string, clientHash: string | null, reply: RsvpReply) {
  const { data, error } = await createAdminClient().rpc("submit_guest_rsvp", { p_wedding_id: weddingId, p_guest_id: guestId, p_client_hash: clientHash, ...replyFields(reply) });
  if (error) throw new Error(`Lưu câu trả lời: ${error.code}`);
  return z.enum(["ok", "rate_limited", "not_found"]).parse(data);
}

/** Ghép với một khách, hoặc bỏ ghép khi `guestId` là null. */
export async function matchRsvp(weddingId: string, id: string, guestId: string | null) {
  const db = createAdminClient();
  const { data, error } = guestId
    ? await db.rpc("match_rsvp", { p_wedding_id: weddingId, p_rsvp_id: id, p_guest_id: guestId })
    : await db.from("rsvps").update({ guest_id: null }).eq("wedding_id", weddingId).eq("id", id).then(({ error }) => ({ data: "ok", error }));
  if (error) throw new Error(`Ghép câu trả lời: ${error.code}`);
  return z.enum(["ok", "answered", "not_found"]).parse(data);
}

const rowSchema = z
  .object({
    id: z.uuid(), guest_id: z.uuid().nullable(), guest_name: z.string(), side: z.enum(["groom", "bride"]), attending: z.boolean(),
    event_ids: z.array(z.string()), party_size: z.int(), note: z.string(), created_at: z.string(), sent_at: z.string().nullable(), updated_at: z.string(),
  })
  .transform((r): RsvpResponse => ({
    id: r.id, guestId: r.guest_id, guestName: r.guest_name, side: r.side, attending: r.attending, eventIds: r.event_ids,
    partySize: r.party_size, note: r.note, createdAt: r.created_at, sentAt: r.sent_at, updatedAt: r.updated_at,
  }));

const columns = "id, guest_id, guest_name, side, attending, event_ids, party_size, note, created_at, sent_at, updated_at";
const PAGE = 1000;

export async function listRsvps(weddingId: string): Promise<RsvpResponse[]> {
  const rows: unknown[] = [];
  // Supabase trả tối đa 1.000 dòng mỗi lần; thiếu trang sau thì tổng số khách sẽ sai mà không ai biết.
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await createAdminClient()
      .from("rsvps")
      .select(columns)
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

export async function findGuestRsvp(weddingId: string, guestId: string): Promise<RsvpResponse | null> {
  const { data, error } = await createAdminClient().from("rsvps").select(columns).eq("wedding_id", weddingId).eq("guest_id", guestId).is("deleted_at", null).maybeSingle();
  if (error) throw new Error(`Đọc câu trả lời: ${error.code}`);
  return data ? rowSchema.parse(data) : null;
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

export async function readSeenAt(weddingId: string) {
  const { data, error } = await createAdminClient().from("weddings").select("answers_seen_at, wishes_seen_at").eq("id", weddingId).single();
  if (error) throw new Error(`Đọc mốc đã xem: ${error.code}`);
  return z.object({ answers_seen_at: z.string(), wishes_seen_at: z.string() }).transform((r) => ({ answers: r.answers_seen_at, wishes: r.wishes_seen_at })).parse(data);
}

/** Chỉ tiến, không lùi, vì hai máy có thể cùng mở trang này. */
export async function setSeenAt(weddingId: string, kind: "answers" | "wishes", at: string) {
  const column = `${kind}_seen_at` as const;
  const { error } = await createAdminClient().from("weddings").update({ [column]: at }).eq("id", weddingId).lt(column, at);
  if (error) throw new Error(`Đánh dấu đã xem: ${error.code}`);
}
