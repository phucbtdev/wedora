import { isSignedBySepay, orderCodesIn, readSepayBody, sepaySchema } from "@/features/billing/sepay";
import { readSepay, receiveTransfer, writeSepay } from "@/features/billing/sepay-repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const MAX_BODY = 64 * 1024;
const answer = (status: number, message?: string) => Response.json(message ? { success: false, message } : { success: true }, { status });

/** SePay gọi vào đây mỗi khi tài khoản có biến động. Trả lời khác 200 thì SePay gửi lại sau. */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) return answer(503, "Wedora chưa sẵn sàng.");
  // Giữ nguyên từng byte nhận được, vì chữ ký tính trên đó.
  const body = new Uint8Array(await request.arrayBuffer());
  if (body.length > MAX_BODY) return answer(413, "Nội dung quá dài.");
  try {
    const { secret } = await readSepay();
    if (!secret) return answer(503, "Wedora chưa lưu khoá bí mật của SePay.");
    if (!isSignedBySepay(secret, body, request.headers.get("x-sepay-signature"), request.headers.get("x-sepay-timestamp"))) return answer(401, "Chữ ký không đúng. Hãy chọn HMAC-SHA256 và lưu cùng một khoá bí mật ở SePay và Wedora.");
    await writeSepay({ last_seen_at: new Date().toISOString() });
    const transfer = sepaySchema.safeParse(await readSepayBody(body, request.headers.get("content-type")));
    if (!transfer.success) {
      // Chỉ ghi tên trường bị sai, không ghi nội dung chuyển khoản vào log.
      const fields = [...new Set(transfer.error.issues.map((i) => i.path.join(".")))].filter(Boolean).join(", ");
      console.error("Không đọc được tin của SePay", fields || "toàn bộ nội dung");
      return answer(400, fields ? `Wedora không đọc được: ${fields}.` : "Wedora không đọc được nội dung. Hãy chọn kiểu dữ liệu JSON.");
    }
    const { id, transferType, transferAmount, content, description } = transfer.data;
    // Tin gửi thử không có giao dịch thật nên chỉ dùng để biết đã kết nối.
    if (id !== "0" && transferType === "in" && transferAmount > 0) await receiveTransfer({ id, amount: transferAmount, content: (content || description).slice(0, 500), codes: orderCodesIn(content, description) });
    return answer(200);
  } catch (e) {
    console.error("Không xử lý được tin của SePay", e);
    return answer(500, "Wedora chưa ghi được. Hãy gửi lại sau.");
  }
}
