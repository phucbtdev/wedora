import "server-only";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { newOrderCode, orderStatuses, type OrderStatus } from "@/features/billing/repository";
import { createAdminClient } from "@/lib/supabase/admin";
import { CLAIM_DAYS, studioStatuses, type Pack, type StudioInput, type StudioStatus } from "./schema";

// Mọi hàm ở đây bỏ qua Row Level Security: nơi gọi phải kiểm tra người dùng trước.

const fail = (what: string, error: { message: string } | null) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};

const studioRow = z.object({ name: z.string(), status: z.enum(studioStatuses), reason: z.string(), credits: z.int() });
export type Studio = { name: string; status: StudioStatus; reason: string; credits: number };

export async function readStudio(ownerId: string): Promise<Studio | null> {
  const { data, error } = await createAdminClient().from("studios").select("name, status, reason, credits").eq("owner_id", ownerId).maybeSingle();
  fail("Đọc studio", error);
  return data && studioRow.parse(data);
}

/** Studio đang hoạt động, null với tài khoản thường, tài khoản chờ duyệt hay đã tạm dừng. */
export async function activeStudio(ownerId: string): Promise<Studio | null> {
  const studio = await readStudio(ownerId);
  return studio?.status === "approved" ? studio : null;
}

export async function registerStudio(ownerId: string, s: StudioInput) {
  const { data, error } = await createAdminClient().rpc("register_studio", { p_owner_id: ownerId, p_name: s.name, p_phone: s.phone, p_area: s.area, p_link: s.link });
  fail("Đăng ký studio", error);
  return data === "ok";
}

const packRows = z.array(z.object({ id: z.int(), credits: z.int(), price: z.int(), is_open: z.boolean() }));

export async function readPacks(): Promise<Pack[]> {
  const { data, error } = await createAdminClient().from("studio_packs").select("id, credits, price, is_open").order("id");
  fail("Đọc gói lượt", error);
  return packRows.parse(data).map(({ is_open, ...p }) => ({ ...p, open: is_open }));
}

export type CreditOrder = { id: string; code: string; credits: number; amount: number; status: OrderStatus; createdAt: string };
const orderRows = z.array(z.object({ id: z.uuid(), code: z.string(), credits: z.int(), amount: z.int(), status: z.enum(orderStatuses), created_at: z.string() }));

/** Các đơn mua lượt, mới nhất trước. Đơn chính studio huỷ thì không cần nhắc lại. */
export async function listCreditOrders(ownerId: string): Promise<CreditOrder[]> {
  const { data, error } = await createAdminClient().from("orders").select("id, code, credits, amount, status, created_at").eq("owner_id", ownerId).not("credits", "is", null).neq("status", "cancelled").order("created_at", { ascending: false }).limit(20);
  fail("Đọc đơn mua lượt", error);
  return orderRows.parse(data).map(({ created_at, ...o }) => ({ ...o, createdAt: created_at }));
}

export async function createCreditOrder(ownerId: string, pack: Pack) {
  const { data, error } = await createAdminClient().rpc("create_credit_order", { p_owner_id: ownerId, p_credits: pack.credits, p_amount: pack.price, p_code: newOrderCode() });
  fail("Tạo đơn mua lượt", error);
  return z.enum(["ok", "not_found", "waiting", "too_many"]).parse(data);
}

/** Studio có đang ẩn dòng "Tạo bằng Wedora" không; null khi chưa có thiệp nào được ẩn. */
export async function readHideCredit(ownerId: string): Promise<boolean | null> {
  const { data, error } = await createAdminClient().from("weddings").select("hide_credit").eq("owner_id", ownerId).neq("plan", "free").order("hide_credit", { ascending: false }).limit(1).maybeSingle();
  fail("Đọc dòng Tạo bằng Wedora", error);
  return data && z.boolean().parse(data.hide_credit);
}

/** Số thiệp đã giao cho cặp đôi. Chỉ đếm, vì sau khi giao studio không còn được xem thiệp đó. */
export async function countHandedOver(ownerId: string): Promise<number> {
  const { count, error } = await createAdminClient().from("weddings").select("id", { count: "exact", head: true }).eq("studio_id", ownerId).neq("owner_id", ownerId);
  fail("Đếm thiệp đã giao", error);
  return count ?? 0;
}

const claimRow = z.object({ code: z.string(), expires_at: z.string() });

/** Link nhận thiệp của một thiệp studio đang giữ. Link cũ còn hạn thì dùng lại, để link đã gửi không hỏng. */
export async function openClaim(ownerId: string, weddingId: string): Promise<{ code: string; expiresAt: string } | null> {
  const db = createAdminClient();
  const owned = await db.from("weddings").select("id").eq("id", weddingId).eq("owner_id", ownerId).eq("studio_id", ownerId).gt("revision", 0).maybeSingle();
  fail("Đọc thiệp cần giao", owned.error);
  if (!owned.data) return null;
  const old = await db.from("wedding_claims").select("code, expires_at").eq("wedding_id", weddingId).gt("expires_at", new Date().toISOString()).maybeSingle();
  fail("Đọc link nhận thiệp", old.error);
  const row = old.data ? claimRow.parse(old.data) : { code: randomBytes(18).toString("base64url"), expires_at: new Date(Date.now() + CLAIM_DAYS * 86_400_000).toISOString() };
  if (!old.data) fail("Tạo link nhận thiệp", (await db.from("wedding_claims").upsert({ wedding_id: weddingId, ...row })).error);
  return { code: row.code, expiresAt: row.expires_at };
}

/** Link đã gửi nhầm người thì huỷ được khi chưa ai nhận. */
export async function closeClaim(ownerId: string, weddingId: string) {
  const db = createAdminClient();
  const owned = await db.from("weddings").select("id").eq("id", weddingId).eq("owner_id", ownerId).maybeSingle();
  fail("Đọc thiệp cần giao", owned.error);
  if (!owned.data) return false;
  fail("Huỷ link nhận thiệp", (await db.from("wedding_claims").delete().eq("wedding_id", weddingId)).error);
  return true;
}

const offerRow = z.object({ weddings: z.object({ owner_id: z.uuid(), groom: z.string().nullable(), bride: z.string().nullable() }) });

/** Thiệp đứng sau một link còn hạn: chỉ tên cặp đôi và tên studio, vì ai có link cũng đọc được. */
export async function readOffer(code: string): Promise<{ couple: string; studio: string } | null> {
  const { data, error } = await createAdminClient().from("wedding_claims").select("weddings(owner_id, groom:content->groom->>displayName, bride:content->bride->>displayName)").eq("code", code).gt("expires_at", new Date().toISOString()).maybeSingle();
  fail("Đọc link nhận thiệp", error);
  if (!data) return null;
  const { owner_id, groom, bride } = offerRow.parse(data).weddings;
  return { couple: [groom, bride].filter(Boolean).join(" & "), studio: (await readStudio(owner_id))?.name ?? "" };
}

export async function claimWedding(ownerId: string, code: string) {
  const { data, error } = await createAdminClient().rpc("claim_wedding", { p_owner_id: ownerId, p_code: code });
  fail("Nhận thiệp", error);
  return z.enum(["ok", "gone", "own", "studio"]).parse(data);
}
