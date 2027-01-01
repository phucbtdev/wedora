import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/** SePay gửi lại tin trong vài giờ khi chưa nhận được trả lời. Tin trùng mã chỉ tính một lần nên không cần chặn sát hơn. */
const MAX_AGE = 24 * 60 * 60;

/** SePay ký `{giờ gửi}.{nội dung gốc}` bằng HMAC-SHA256 và gửi chữ ký dạng `sha256=...`. */
export function isSignedBySepay(secret: string, body: Uint8Array, signature: string | null, timestamp: string | null, now = Date.now()) {
  if (!signature || !timestamp || !/^\d{1,12}$/.test(timestamp) || Math.abs(now / 1000 - Number(timestamp)) > MAX_AGE) return false;
  const expected = Buffer.from(`sha256=${createHmac("sha256", secret).update(`${timestamp}.`).update(body).digest("hex")}`);
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

const text = z.string().nullish().transform((s) => s ?? "");

/** SePay cho chọn gửi JSON hoặc dạng form ở từng webhook, nên đọc được cả hai. Trả về null khi không đọc được. */
export async function readSepayBody(body: Uint8Array<ArrayBuffer>, contentType: string | null): Promise<unknown> {
  try {
    if (contentType && /form-data|urlencoded/i.test(contentType)) return Object.fromEntries(await new Response(body, { headers: { "content-type": contentType } }).formData());
    return JSON.parse(new TextDecoder().decode(body));
  } catch {
    return null;
  }
}

/** Chỉ đọc phần cần dùng. Số có thể tới dưới dạng chữ. Mã 0 là tin SePay gửi thử. */
export const sepaySchema = z.object({
  id: z.union([z.int().nonnegative().transform(String), z.string().trim().min(1).max(64)]),
  transferType: z.string().toLowerCase().pipe(z.enum(["in", "out"])),
  transferAmount: z.union([z.number(), z.string().regex(/^\d+(\.0+)?$/).transform(Number)]).pipe(z.int().nonnegative().max(2_000_000_000)),
  content: text,
  description: text,
});

/** Mã đơn trong nội dung chuyển khoản. Ngân hàng hay chèn dấu cách, dấu gạch hoặc đổi sang chữ thường. */
export const orderCodesIn = (...texts: string[]) => [...new Set(texts.flatMap((t) => t.toUpperCase().replace(/[^A-Z0-9]/g, "").match(/WEDORA[A-Z0-9]{6}/g) ?? []))];

export const sepayKeySchema = z.string().trim().min(16, "Khoá bí mật có ít nhất 16 ký tự. Hãy chép đủ từ SePay.").max(500, "Khoá bí mật dài quá 500 ký tự.").regex(/^[\x21-\x7e]+$/, "Khoá bí mật không có dấu cách hay chữ có dấu. Hãy chép lại từ SePay.");

export const transferResults = ["opened", "over", "short", "off", "closed", "gone", "unmatched"] as const;
export type TransferResult = (typeof transferResults)[number];
