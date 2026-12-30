import "server-only";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { guestCodeSchema, type Guest, type GuestInput } from "./schema";

// Bỏ các ký tự dễ nhìn nhầm. 12 ký tự cho khoảng 59 bit, không dò được.
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const newCode = () => Array.from({ length: 12 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

const columns = "id, code, name, salutation, side, max_party, note, sent_at, created_at";
const rowSchema = z
  .object({ id: z.uuid(), code: guestCodeSchema, name: z.string(), salutation: z.string(), side: z.enum(["groom", "bride"]), max_party: z.int(), note: z.string(), sent_at: z.string().nullable(), created_at: z.string() })
  .transform((r): Guest => ({ id: r.id, code: r.code, name: r.name, salutation: r.salutation, side: r.side, maxParty: r.max_party, note: r.note, sentAt: r.sent_at ?? "", createdAt: r.created_at }));

const table = () => createAdminClient().from("guests");
const PAGE = 1000;

export async function listGuests(weddingId: string): Promise<Guest[]> {
  const rows: unknown[] = [];
  // Supabase trả tối đa 1.000 dòng mỗi lần.
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await table().select(columns).eq("wedding_id", weddingId).is("deleted_at", null).order("created_at").order("id").range(from, from + PAGE - 1);
    if (error) throw new Error(`Đọc danh sách khách: ${error.code}`);
    rows.push(...data);
    if (data.length < PAGE) return z.array(rowSchema).parse(rows);
  }
}

/** Khách của link riêng. Mã sai, đã đổi hoặc của thiệp khác thì trả về null, và thiệp hiện như link chung. */
export async function findGuest(weddingId: string, rawCode: unknown): Promise<Guest | null> {
  const code = guestCodeSchema.safeParse(rawCode);
  if (!code.success) return null;
  const { data, error } = await table().select(columns).eq("wedding_id", weddingId).eq("code", code.data).is("deleted_at", null).maybeSingle();
  if (error) throw new Error(`Đọc khách mời: ${error.code}`);
  return data ? rowSchema.parse(data) : null;
}

const editable = (g: GuestInput) => ({ name: g.name, salutation: g.salutation, side: g.side, max_party: g.maxParty, note: g.note });

export async function insertGuests(weddingId: string, limit: number, guests: GuestInput[]) {
  const rows = guests.map((g, position) => ({ id: g.id, code: newCode(), ...editable(g), position }));
  const { data, error } = await createAdminClient().rpc("add_guests", { p_wedding_id: weddingId, p_limit: limit, p_guests: rows });
  if (error) throw new Error(`Thêm khách: ${error.code}`);
  return z.enum(["ok", "full", "not_found"]).parse(data);
}

/** Trả về false khi không có khách này trong đám cưới. */
async function change(weddingId: string, id: string, values: Record<string, unknown>) {
  const { data, error } = await table().update(values).eq("wedding_id", weddingId).eq("id", id).select("id");
  if (error) throw new Error(`Sửa khách: ${error.code}`);
  return data.length > 0;
}

export const updateGuest = (weddingId: string, guest: GuestInput) => change(weddingId, guest.id, editable(guest));
export const setSent = (weddingId: string, id: string, sent: boolean) => change(weddingId, id, { sent_at: sent ? new Date().toISOString() : null });
export const renewCode = (weddingId: string, id: string) => change(weddingId, id, { code: newCode() });

export async function setDeleted(weddingId: string, id: string, deleted: boolean) {
  const found = await change(weddingId, id, { deleted_at: deleted ? new Date().toISOString() : null });
  // Quá thời gian hoàn tác thì xoá hẳn, không giữ dữ liệu của khách lâu hơn cần thiết.
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const purge = await table().delete().eq("wedding_id", weddingId).lt("deleted_at", dayAgo);
  if (purge.error) console.error("Không dọn được khách đã xoá", purge.error.code);
  return found;
}
