"use server";

import { isSupabaseConfigured, supabaseConfig } from "@/lib/supabase/config";
import { currentUser } from "@/lib/supabase/user";
import { endpointSchema } from "./endpoint";
import { addDevice, hasDevice, removeDevice } from "./repository";
import { vapidKeys } from "./vapid";

/** Khoá công khai để trình duyệt đăng ký, và máy này có đang báo cho tài khoản này không. */
export async function readPush(endpoint: unknown): Promise<{ publicKey: string; on: boolean } | null> {
  const user = isSupabaseConfigured() ? await currentUser() : null;
  if (!user) return null;
  const device = endpointSchema.safeParse(endpoint);
  return { publicKey: vapidKeys(supabaseConfig().secretKey).publicKey, on: device.success && (await hasDevice(user.id, device.data)) };
}

/** Trả về false khi hết phiên đăng nhập hoặc trình duyệt dùng dịch vụ thông báo mà Wedora chưa hỗ trợ. */
export async function changePush(endpoint: unknown, on: unknown): Promise<boolean> {
  const user = await currentUser();
  const device = endpointSchema.safeParse(endpoint);
  if (!user || !device.success) return false;
  await (on === true ? addDevice : removeDevice)(user.id, device.data);
  return true;
}
