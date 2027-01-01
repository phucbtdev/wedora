import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { transferResults } from "./sepay";

// Mọi hàm ở đây bỏ qua Row Level Security: nơi gọi phải kiểm tra chữ ký của SePay hoặc quyền quản trị trước.

const fail = (what: string, error: { message: string } | null) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};

const settingsSchema = z.object({ enabled: z.boolean(), secret: z.string().nullable(), last_seen_at: z.string().nullable() });

export async function readSepay() {
  const { data, error } = await createAdminClient().from("sepay_settings").select("enabled, secret, last_seen_at").maybeSingle();
  fail("Đọc thiết lập SePay", error);
  const s = data && settingsSchema.parse(data);
  return { enabled: s?.enabled ?? false, secret: s?.secret ?? null, lastSeenAt: s?.last_seen_at ?? null };
}

export async function writeSepay(change: { secret?: string; enabled?: boolean; last_seen_at?: string | null }) {
  // Chỉ đổi phần được đưa vào, vì tin của SePay có thể tới đúng lúc quản trị đang lưu.
  const table = () => createAdminClient().from("sepay_settings");
  const { data, error } = await table().update(change).eq("only_row", true).select("only_row");
  fail("Lưu thiết lập SePay", error);
  if (data!.length === 0) fail("Lưu thiết lập SePay", (await table().insert(change)).error);
}

export async function receiveTransfer(t: { id: string; amount: number; content: string; codes: string[] }) {
  const { data, error } = await createAdminClient().rpc("receive_transfer", { p_id: t.id, p_amount: t.amount, p_content: t.content, p_codes: t.codes });
  fail("Ghi khoản tiền vào", error);
  return z.enum([...transferResults, "ignored"]).parse(data);
}

const transferSchema = z.object({ id: z.string(), amount: z.int(), content: z.string(), result: z.enum(transferResults), created_at: z.string(), reviewed_at: z.string().nullable(), orders: z.object({ code: z.string(), amount: z.int() }).nullable() });

export async function readSepayView() {
  const query = () => createAdminClient().from("bank_transfers").select("id, amount, content, result, created_at, reviewed_at, orders(code, amount)").order("created_at", { ascending: false });
  // Khoản cần xem luôn hiện, kể cả khi sau đó có nhiều khoản khác.
  const [settings, review, recent] = await Promise.all([readSepay(), query().neq("result", "opened").is("reviewed_at", null).limit(50), query().or("result.eq.opened,reviewed_at.not.is.null").limit(10)]);
  fail("Đọc các khoản tiền vào", review.error ?? recent.error);
  const items = (rows: unknown) => z.array(transferSchema).parse(rows).map(({ created_at, reviewed_at, orders, ...t }) => ({ ...t, createdAt: created_at, needsReview: t.result !== "opened" && !reviewed_at, order: orders }));
  return { enabled: settings.enabled, /** Bốn ký tự cuối, để nhận ra khoá; khoá đầy đủ không bao giờ rời máy chủ */ keyEnd: settings.secret?.slice(-4) ?? null, lastSeenAt: settings.lastSeenAt, review: items(review.data), recent: items(recent.data) };
}
export type SepayView = Awaited<ReturnType<typeof readSepayView>>;
export type Transfer = SepayView["review"][number];

export async function markReviewed(by: { id: string } | { order_id: string }) {
  const { error } = await createAdminClient().from("bank_transfers").update({ reviewed_at: new Date().toISOString() }).match(by).is("reviewed_at", null);
  fail("Đánh dấu khoản tiền vào", error);
}
