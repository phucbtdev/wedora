import { randomUUID } from "node:crypto";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { expect, type BrowserContext } from "@playwright/test";
import { sampleWedding } from "../src/lib/sample-wedding";
import type { PublishedContent } from "../src/lib/wedding";

// Chạy với Supabase cục bộ (xem README). Google không đăng nhập tự động được, nên test tạo phiên
// bằng mật khẩu thử; mọi thứ sau bước đăng nhập giống hệt người dùng thật.
export const url = process.env.SUPABASE_URL ?? "";
export const publishable = process.env.SUPABASE_PUBLISHABLE_KEY ?? "";
export const secret = process.env.SUPABASE_SECRET_KEY ?? "";
export const hasLocalSupabase = /^http:\/\/(127\.0\.0\.1|localhost):/.test(url);
export const needSupabase = "Cần Supabase cục bộ; không bao giờ chạy trên dữ liệu thật";

export type User = { id: string; email: string; password: string };

export async function createUser(metadata: Record<string, string> = {}, admin = false): Promise<User> {
  const user = { email: `${randomUUID()}@example.com`, password: randomUUID() };
  const { data, error } = await createClient(url, secret).auth.admin.createUser({ ...user, email_confirm: true, user_metadata: metadata, app_metadata: admin ? { role: "admin" } : {} });
  if (error) throw error;
  return { ...user, id: data.user.id };
}

export async function signIn(context: BrowserContext, user: User) {
  const jar = new Map<string, string>();
  const client = createServerClient(url, publishable, {
    cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (list) => list.forEach((c) => jar.set(c.name, c.value)) },
  });
  const { error } = await client.auth.signInWithPassword(user);
  if (error) throw error;
  await context.addCookies([...jar].map(([name, value]) => ({ name, value, url: "http://localhost:3100", httpOnly: true, sameSite: "Lax" as const })));
}

export const newSlug = () => `thu-${randomUUID().slice(0, 13)}`;

/** Đăng nhập thẳng vào Supabase bằng khoá công khai, để thử lách qua máy chủ Wedora. */
export async function directClient(user?: User) {
  const client = createClient(url, publishable, { auth: { persistSession: false } });
  if (user) await client.auth.signInWithPassword(user);
  return client;
}

/** Một đám cưới đã xuất bản, với nội dung mẫu. */
export async function publishWedding(change: Partial<PublishedContent> = {}) {
  const owner = await createUser();
  const slug = newSlug();
  const admin = createClient(url, secret);
  const { data, error } = await admin.from("weddings").insert({ owner_id: owner.id }).select("id").single();
  if (error) throw error;
  const content = { ...sampleWedding, photos: [], ...change };
  const result = await admin.rpc("publish_invitation", { p_owner_id: owner.id, p_base_revision: 0, p_slug: slug, p_template_id: "song-hy", p_content: content });
  expect(result.data[0].status).toBe("ok");
  return { owner, slug, id: data.id as string, admin, content };
}
