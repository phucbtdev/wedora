import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { createUser, hasLocalSupabase, needSupabase, secret, signIn, url } from "./supabase";

test.skip(!hasLocalSupabase, needSupabase);

const sheet = (page: Page) => page.getByRole("dialog");
const readUser = async (id: string) => (await createClient(url, secret).auth.admin.getUserById(id)).data.user!;
const find = async (page: Page, q: string) => {
  await page.goto(`/quan-tri/tai-khoan?q=${encodeURIComponent(q)}`);
  await expect(page.getByText("1 tài khoản", { exact: true })).toBeVisible();
};

test("khoá thì phiên đang mở mất hiệu lực ngay, mở khoá thì vào lại được; cấp và bỏ quyền quản trị", async ({ page, context, browser, baseURL }) => {
  const code = crypto.randomUUID().slice(0, 8);
  const target = await createUser({ full_name: `Đặng Thuỷ ${code}` });
  const theirs = await browser.newContext({ baseURL });
  await signIn(theirs, target);
  const visitor = await theirs.newPage();
  await visitor.goto("/dang-nhap");
  await expect(visitor.getByRole("main").getByText(target.email)).toBeVisible();

  await signIn(context, await createUser({}, true));
  await page.goto("/quan-tri");
  await page.getByRole("navigation", { name: "Menu quản trị" }).getByRole("link", { name: "Khách hàng" }).click();
  await page.getByRole("navigation", { name: "Khách hàng" }).getByRole("link", { name: "Tài khoản" }).click();
  await page.getByLabel("Tìm tài khoản").fill(`dang thuy ${code}`);
  await page.getByRole("button", { name: "Tìm", exact: true }).click();
  const row = page.getByRole("button", { name: `Đặng Thuỷ ${code}` });
  await row.click();
  await expect(sheet(page)).toContainText(target.email);
  await sheet(page).getByRole("button", { name: "Khoá tài khoản" }).click();
  await expect(sheet(page)).toContainText("Thiệp đã gửi vẫn mở");
  await sheet(page).getByRole("button", { name: "Để nguyên" }).click();
  expect((await readUser(target.id)).banned_until ?? null).toBeNull();
  await sheet(page).getByRole("button", { name: "Khoá tài khoản" }).click();
  await sheet(page).getByRole("button", { name: "Khoá tài khoản" }).click();
  await expect(sheet(page).getByText("Đang khoá", { exact: true })).toBeVisible();
  await expect(sheet(page).getByRole("button", { name: "Cấp quyền quản trị" })).toHaveCount(0);

  await visitor.reload();
  await expect(visitor.getByRole("button", { name: /Google/ })).toBeVisible();
  await expect(signIn(theirs, target)).rejects.toThrow(/banned/i);
  await visitor.goto("/auth/callback?error=access_denied&error_code=user_banned");
  await expect(visitor.getByRole("main").getByRole("alert")).toContainText("đang bị khoá");

  await sheet(page).getByRole("button", { name: "Mở khoá tài khoản" }).click();
  await sheet(page).getByRole("button", { name: "Mở khoá tài khoản" }).click();
  await expect(sheet(page).getByText("Thường", { exact: true })).toBeVisible();
  await signIn(theirs, target);
  await visitor.goto("/quan-tri/tai-khoan");
  await expect(visitor.getByText("không có quyền quản trị")).toBeVisible();

  const provider = (await readUser(target.id)).app_metadata.provider;
  await sheet(page).getByRole("button", { name: "Cấp quyền quản trị" }).click();
  await sheet(page).getByRole("button", { name: "Cấp quyền quản trị" }).click();
  await expect(sheet(page).getByText("Quản trị", { exact: true })).toBeVisible();
  await expect(sheet(page).getByRole("button", { name: "Khoá tài khoản" }), "phải bỏ quyền trước khi khoá").toHaveCount(0);
  await visitor.reload();
  await expect(visitor.getByRole("heading", { name: "Khách hàng" })).toBeVisible();
  await sheet(page).getByRole("button", { name: "Bỏ quyền quản trị" }).click();
  await sheet(page).getByRole("button", { name: "Bỏ quyền quản trị" }).click();
  await expect(sheet(page).getByText("Thường", { exact: true })).toBeVisible();
  const after = await readUser(target.id);
  expect([after.app_metadata.role ?? null, after.app_metadata.provider]).toEqual([null, provider]);
  await visitor.reload();
  await expect(visitor.getByText("không có quyền quản trị")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(row).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("người thường, người đang bị khoá và chính quản trị đó không đổi được qua đường gọi thẳng máy chủ", async ({ page, context, browser, baseURL }) => {
  const admin = await createUser({}, true);
  const target = await createUser();
  await signIn(context, admin);
  await find(page, target.email);
  await page.getByRole("button", { name: target.email }).click();
  await sheet(page).getByRole("button", { name: "Khoá tài khoản" }).click();
  const sent = page.waitForRequest((r) => r.method() === "POST" && (r.postData() ?? "").includes('"lock"'));
  await sheet(page).getByRole("button", { name: "Khoá tài khoản" }).click();
  const headers = (await sent).headers();
  await expect(sheet(page).getByText("Đang khoá", { exact: true })).toBeVisible();
  const send = async (as: Page, id: string, change: string) =>
    (await as.request.post("/quan-tri/tai-khoan", { data: JSON.stringify([{ id, change }]), headers: { "next-action": headers["next-action"]!, "content-type": headers["content-type"]!, accept: "text/x-component", origin: baseURL! } })).text();

  const plain = await createUser();
  const other = await browser.newContext({ baseURL });
  await signIn(other, plain);
  const outsider = await other.newPage();
  for (const [id, change] of [[plain.id, "grant"], [admin.id, "lock"], [target.id, "unlock"]] as const) await send(outsider, id, change);
  expect((await readUser(plain.id)).app_metadata.role).toBeUndefined();
  expect((await readUser(admin.id)).banned_until ?? null).toBeNull();
  expect((await readUser(target.id)).banned_until ?? null).not.toBeNull();

  for (const change of ["lock", "revoke"]) expect(await send(page, admin.id, change)).toContain("chính mình");
  expect(await send(page, target.id, "grant")).toContain("đang bị khoá");
  expect((await readUser(admin.id)).app_metadata.role).toBe("admin");
  await find(page, admin.email);
  await page.getByRole("button", { name: admin.email }).click();
  await expect(sheet(page)).toContainText("chính mình");
  await expect(sheet(page).getByRole("button", { name: /quyền|Khoá/ })).toHaveCount(0);

  // Mọi yêu cầu đọc của trang này, người thường gửi lại thì không nhận được gì.
  const reading = page.waitForRequest((r) => r.method() === "POST" && (r.postData() ?? "").includes('"tat-ca"'));
  await page.goto(`/quan-tri/tai-khoan?q=${encodeURIComponent(target.email)}`);
  const read = await reading;
  const replay = async (as: Page) => (await as.request.post("/quan-tri/tai-khoan", { data: read.postData()!, headers: { "content-type": headers["content-type"]!, "next-action": read.headers()["next-action"]!, accept: "text/x-component", origin: baseURL! } })).text();
  expect(await replay(page)).toContain(target.email);
  expect(await replay(outsider)).not.toContain(target.email);
});

test("không có kết quả thì chỉ lối quay lại; trang quá lớn về trang cuối", async ({ page, context }) => {
  await signIn(context, await createUser({}, true));
  await page.goto("/quan-tri/tai-khoan?q=khong-co-ai-ten-nay");
  await expect(page.getByText("Không có tài khoản nào")).toBeVisible();
  await page.getByRole("link", { name: "Xem mọi tài khoản" }).click();
  await expect(page.getByText(/^[\d.]+ tài khoản$/)).toBeVisible();
  await page.goto("/quan-tri/tai-khoan?trang=9999");
  await expect(page.getByText(/^[\d.]+ tài khoản$/)).toBeVisible();
  expect(await page.getByRole("main").getByRole("button").count()).toBeGreaterThan(1);
});
