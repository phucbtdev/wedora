import "server-only";
import type { User } from "@supabase/supabase-js";
import { removeAccount } from "@/features/publish/remove-account";
import { pageOf } from "@/lib/paginate";
import { createAdminClient } from "@/lib/supabase/admin";
import { readProfile } from "@/lib/supabase/profile";
import { isAdmin, isLocked } from "@/lib/supabase/user";
import { matches, refusal, type AccountChange, type AccountFilters } from "./account-filters";

// Mọi hàm ở đây bỏ qua Row Level Security: chỉ gọi sau khi đã kiểm tra quyền quản trị.

const PAGE_SIZE = 20;
const SCAN_SIZE = 1000;
/** Supabase không có khoá vĩnh viễn, nên đặt 100 năm. */
const FOREVER = "876000h";

const fail = (what: string, error: { message: string } | null) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};

async function toItem(user: User, viewerId: string) {
  const { count, error } = await createAdminClient().from("weddings").select("id", { count: "exact", head: true }).eq("owner_id", user.id);
  fail("Đếm đám cưới của tài khoản", error);
  return {
    id: user.id,
    email: user.email ?? "",
    ...readProfile(user.user_metadata),
    admin: isAdmin(user),
    locked: isLocked(user),
    self: user.id === viewerId,
    createdAt: user.created_at,
    lastSignInAt: user.last_sign_in_at ?? null,
    weddings: count ?? 0,
  };
}
export type AccountItem = Awaited<ReturnType<typeof toItem>>;

async function readUsers(page: number, perPage: number) {
  const { data, error } = await createAdminClient().auth.admin.listUsers({ page, perPage });
  fail("Đọc danh sách tài khoản", error);
  return { users: data.users, total: "total" in data ? data.total : 0 };
}

/** Supabase không cho lọc tài khoản, nên khi tìm phải đọc lần lượt từng trang. */
export async function scanUsers(keep: (user: User) => boolean) {
  const found: User[] = [];
  for (let page = 1; ; page++) {
    const { users } = await readUsers(page, SCAN_SIZE);
    found.push(...users.filter(keep));
    if (users.length < SCAN_SIZE) return found;
  }
}

export async function findAccounts(filters: AccountFilters, viewerId: string) {
  const scanned = filters.q || filters.status !== "tat-ca"
    ? await scanUsers((u) => matches({ name: readProfile(u.user_metadata).name, email: u.email ?? "", admin: isAdmin(u), locked: isLocked(u) }, filters))
    : null;
  const total = scanned ? scanned.length : (await readUsers(1, 1)).total;
  const { page, pages, start } = pageOf(total, String(filters.page), PAGE_SIZE);
  const users = scanned ? scanned.slice(start, start + PAGE_SIZE) : (await readUsers(page, PAGE_SIZE)).users;
  return { items: await Promise.all(users.map((u) => toItem(u, viewerId))), total, page, pages };
}

export async function applyChange(id: string, change: AccountChange, viewerId: string): Promise<{ ok: true; /** null: đã xoá tài khoản */ item: AccountItem | null } | { ok: false; message: string }> {
  const { admin } = createAdminClient().auth;
  const { data: before, error: readError } = await admin.getUserById(id);
  if (readError?.status === 404) return { ok: false, message: "Tài khoản này không còn nữa. Hãy tải lại trang." };
  fail("Đọc tài khoản", readError);
  const user = before.user!;
  const message = refusal(change, { admin: isAdmin(user), locked: isLocked(user), self: id === viewerId });
  if (message) return { ok: false, message };
  if (change === "delete") {
    await removeAccount(id);
    return { ok: true, item: null };
  }
  // Supabase gộp `app_metadata` với phần đang có; giá trị null xoá đúng khoá đó.
  const values = {
    lock: { ban_duration: FOREVER },
    unlock: { ban_duration: "none" },
    grant: { app_metadata: { role: "admin" } },
    revoke: { app_metadata: { role: null } },
  }[change];
  const { data, error } = await admin.updateUserById(id, values);
  fail("Đổi tài khoản", error);
  return { ok: true, item: await toItem(data.user!, viewerId) };
}
