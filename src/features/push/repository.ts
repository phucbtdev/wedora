import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { supabaseConfig } from "@/lib/supabase/config";
import { vapidHeader } from "./vapid";

const MAX_DEVICES = 10;
const table = () => createAdminClient().from("push_subscriptions");

export async function hasDevice(userId: string, endpoint: string) {
  const { data, error } = await table().select("endpoint").eq("user_id", userId).eq("endpoint", endpoint).maybeSingle();
  if (error) throw new Error(`Đọc máy nhận thông báo: ${error.code}`);
  return data !== null;
}

/** Một trình duyệt chỉ báo cho một tài khoản: tài khoản bật sau cùng. */
export async function addDevice(userId: string, endpoint: string) {
  const { error } = await table().upsert({ endpoint, user_id: userId, created_at: new Date().toISOString() });
  if (error) throw new Error(`Lưu máy nhận thông báo: ${error.code}`);
  const old = await table().select("endpoint").eq("user_id", userId).order("created_at", { ascending: false }).range(MAX_DEVICES, MAX_DEVICES + 50);
  if (old.data?.length) await Promise.all(old.data.map((d) => removeDevice(userId, String(d.endpoint))));
}

export async function removeDevice(userId: string, endpoint: string) {
  const { error } = await table().delete().eq("user_id", userId).eq("endpoint", endpoint);
  if (error) throw new Error(`Bỏ máy nhận thông báo: ${error.code}`);
}

/**
 * Gọi các máy của chủ đám cưới dậy. Không gửi kèm nội dung: máy tự hỏi Wedora số tin mới,
 * nên tên khách không đi qua Google hay Apple. Không ném lỗi, vì câu trả lời của khách đã lưu xong rồi.
 */
export async function pushNews(weddingId: string) {
  try {
    const wedding = await createAdminClient().from("weddings").select("owner_id").eq("id", weddingId).single();
    if (wedding.error) throw new Error(`Đọc chủ đám cưới: ${wedding.error.code}`);
    const devices = await table().select("endpoint").eq("user_id", wedding.data.owner_id).limit(MAX_DEVICES);
    if (devices.error) throw new Error(`Đọc máy nhận thông báo: ${devices.error.code}`);
    await Promise.all(devices.data.map((d) => wake(String(d.endpoint))));
  } catch (e) {
    console.error("Chưa gửi được thông báo", e);
  }
}

async function wake(endpoint: string) {
  const { host } = new URL(endpoint);
  const site = process.env.SITE_URL ?? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "wedora-mocha.vercel.app"}`;
  const response = await fetch(endpoint, {
    method: "POST",
    // Máy tắt thì dịch vụ giữ lại một ngày; `Topic` cùng tên nên chỉ giữ lần mới nhất.
    headers: { Authorization: vapidHeader(endpoint, supabaseConfig().secretKey, site), TTL: "86400", Topic: "tin-moi", "Content-Length": "0" },
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  // Người dùng đã gỡ quyền hoặc xoá trình duyệt.
  if (response && (response.status === 404 || response.status === 410)) await table().delete().eq("endpoint", endpoint);
  // Không ghi địa chỉ vào log vì nó gắn với một máy cụ thể.
  else if (!response?.ok) console.error("Dịch vụ thông báo từ chối", host, response?.status ?? "không kết nối được");
}
