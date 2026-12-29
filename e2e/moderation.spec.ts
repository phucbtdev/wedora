import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { sampleWedding } from "../src/lib/sample-wedding";
import { createUser, directClient, hasLocalSupabase, needSupabase, newSlug, secret, signIn, url } from "./supabase";

test.skip(!hasLocalSupabase, needSupabase);

const sheet = (page: Page) => page.getByRole("dialog");
const db = createClient(url || "http://localhost", secret || "x");
const shotDir = process.env.SHOT_DIR;
const shot = async (page: Page, name: string) => { if (shotDir) { await page.waitForTimeout(500); await page.screenshot({ path: `${shotDir}/kh-${name}-${page.viewportSize()!.width}.png` }); } };

/** Một thiệp đang mở, đang hiện trên trang Các cặp đôi, có một ảnh trong kho ảnh. */
async function invitation(groom = "Khương") {
  const owner = await createUser();
  const { data } = await db.from("weddings").insert({ owner_id: owner.id }).select("id").single().throwOnError();
  const id = data!.id as string;
  const slug = newSlug();
  await db.rpc("publish_invitation", { p_owner_id: owner.id, p_base_revision: 0, p_slug: slug, p_template_id: "song-hy", p_content: { ...sampleWedding, gifts: [], groom: { ...sampleWedding.groom, displayName: groom } } }).throwOnError();
  await db.from("weddings").update({ listed_at: new Date().toISOString() }).eq("id", id).throwOnError();
  await db.storage.from("photos").upload(`${id}/${randomUUID()}/480.jpg`, Buffer.from([0xff, 0xd8, 0xff, 0xd9]), { contentType: "image/jpeg" });
  return { owner, id, slug };
}
const photos = async (id: string) => (await db.storage.from("photos").list(id)).data!.length;
const read = async (id: string) => (await db.from("weddings").select("locked_reason, listed_at, revision").eq("id", id).maybeSingle()).data;
const find = async (page: Page, slug: string) => {
  await page.goto(`/quan-tri/dam-cuoi?q=${slug}`);
  await page.getByRole("button", { name: /Khương/ }).click();
};
/** Bấm một việc rồi bấm xác nhận; nút xác nhận trùng tên. */
const twice = async (page: Page, name: string) => {
  for (let i = 0; i < 2; i++) await sheet(page).getByRole("button", { name, exact: true }).click();
};

test("khách báo cáo, quản trị khoá thì khách không xem được, cặp đôi biết lý do và không tự mở được; mở khoá là như cũ", async ({ page, context, browser, baseURL }) => {
  test.setTimeout(90_000);
  const { owner, id, slug } = await invitation();
  // Mỗi lần chạy là một địa chỉ mạng khác, để không chạm giới hạn 10 báo cáo mỗi ngày.
  const guestContext = await browser.newContext({ baseURL, viewport: page.viewportSize(), reducedMotion: "reduce", extraHTTPHeaders: { "x-forwarded-for": randomUUID() } });
  const guest = await guestContext.newPage();
  await guest.goto(`/${slug}`);
  await guest.getByRole("button", { name: "Báo cáo thiệp này" }).click();
  await shot(guest, "form");
  const form = guest.getByRole("form", { name: "Báo cáo thiệp" });
  await form.getByRole("button", { name: "Gửi báo cáo" }).click();
  await expect(form.getByRole("alert")).toContainText("chọn một lý do");
  await form.getByText("Lý do khác").click();
  await form.getByRole("button", { name: "Gửi báo cáo" }).click();
  await expect(form.getByRole("alert")).toContainText("viết ngắn gọn");
  await form.getByText("Mạo danh người khác").click();
  await form.getByLabel(/Nói rõ thêm/).fill("Đây là ảnh của tôi");
  const sending = guest.waitForRequest((r) => r.method() === "POST" && (r.postData() ?? "").includes("gia-mao"));
  await form.getByRole("button", { name: "Gửi báo cáo" }).click();
  const report = await sending;
  await expect(guest.getByText("Wedora đã nhận báo cáo")).toBeVisible();
  expect(await guest.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  // Gửi hàng loạt từ một nơi thì bị chặn ở lần thứ 11.
  const again = async () => (await guest.request.post(`/${slug}`, { data: report.postData()!, headers: { "next-action": report.headers()["next-action"]!, "content-type": report.headers()["content-type"]!, accept: "text/x-component", origin: baseURL! } })).text();
  for (let i = 0; i < 9; i++) expect(await again()).toContain('"ok":true');
  expect(await again()).toContain("quá nhiều báo cáo");

  await signIn(context, await createUser({}, true));
  await page.goto("/quan-tri");
  await page.getByRole("link", { name: /thiệp bị báo cáo/ }).click();
  await expect(page.getByText(/^\d+ đám cưới$/)).toBeVisible();
  await page.goto(`/quan-tri/dam-cuoi?q=${slug}&trang-thai=bi-bao-cao`);
  await expect(page.getByText("1 đám cưới", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Khương/ }).click();
  await expect(sheet(page)).toContainText("10 báo cáo chưa xem");
  await expect(sheet(page)).toContainText("Đây là ảnh của tôi");
  await expect(sheet(page)).toContainText("Và 5 báo cáo cũ hơn");
  await shot(page, "sheet");
  await sheet(page).getByRole("button", { name: "Khoá thiệp", exact: true }).click();
  await expect(sheet(page).getByRole("radio", { name: "Mạo danh người khác" })).toBeChecked();
  await shot(page, "confirm");
  await sheet(page).getByRole("button", { name: "Để nguyên" }).click();
  expect((await read(id))!.locked_reason).toBeNull();
  await twice(page, "Khoá thiệp");
  await expect(sheet(page).getByText("Lý do khoá")).toBeVisible();
  await expect(sheet(page)).not.toContainText("báo cáo chưa xem");

  await guest.goto(`/${slug}`);
  await expect(guest.getByRole("heading", { name: "Thiệp này không xem được" })).toBeVisible();
  await expect(guest.getByRole("article")).toHaveCount(0);
  expect((await guest.request.get(`/${slug}/anh-chia-se`)).status()).toBe(404);
  await guest.goto("/cap-doi");
  await expect(guest.locator(`a[href="/${slug}"]`)).toHaveCount(0);

  const theirs = await browser.newContext({ baseURL, viewport: page.viewportSize() });
  await signIn(theirs, owner);
  const couple = await theirs.newPage();
  await couple.goto("/dang-nhap");
  await expect(couple.getByText("Wedora đã khoá thiệp này")).toBeVisible();
  await expect(couple.getByText("Lý do: Mạo danh người khác.")).toBeVisible();
  await expect(couple.getByRole("link", { name: "Xem thiệp" })).toHaveCount(0);
  await shot(couple, "owner");
  await couple.goto("/quan-ly-thiep");
  await expect(couple.getByText("Bị khoá").filter({ visible: true })).toBeVisible();
  await couple.goto(`/${slug}`);
  await expect(couple.getByRole("heading", { name: "Thiệp này không xem được" })).toBeVisible();
  // Cập nhật nội dung hay bật hiện lại cũng không gỡ được khoá.
  await db.rpc("publish_invitation", { p_owner_id: owner.id, p_base_revision: 1, p_slug: slug, p_template_id: "song-hy", p_content: { ...sampleWedding, gifts: [] } }).throwOnError();
  await (await directClient(owner)).from("weddings").update({ locked_at: null, locked_reason: null }).eq("id", id);
  expect((await read(id))!.locked_reason).toBe("gia-mao");
  await guest.goto(`/${slug}`);
  await expect(guest.getByRole("article")).toHaveCount(0);

  await page.goto(`/${slug}`);
  await expect(page.getByText("chỉ quản trị xem được")).toBeVisible();
  await expect(page.getByRole("article")).toBeVisible();
  await page.goto(`/quan-tri/dam-cuoi?q=${slug}&trang-thai=dang-khoa`);
  await page.getByRole("button", { name: /Trọng Phúc/ }).click();
  await twice(page, "Mở khoá thiệp");
  await expect(sheet(page).getByRole("button", { name: "Khoá thiệp", exact: true })).toBeVisible();
  await twice(page, "Gỡ khỏi trang Các cặp đôi");
  await expect(sheet(page).getByRole("button", { name: "Gỡ khỏi trang Các cặp đôi" })).toHaveCount(0);
  await expect.poll(() => read(id)).toMatchObject({ locked_reason: null, listed_at: null });
  await guest.goto(`/${slug}`);
  await expect(guest.getByRole("article")).toBeVisible();
});

test("bỏ qua báo cáo; người thường gọi thẳng máy chủ thì không khoá được và không đọc được báo cáo", async ({ page, context, browser, baseURL }) => {
  const { owner, id, slug } = await invitation();
  await db.from("reports").insert({ wedding_id: id, reason: "khac", note: "Báo cáo kín", client_hash: randomUUID() }).throwOnError();
  await signIn(context, await createUser({}, true));
  await find(page, slug);
  await expect(sheet(page)).toContainText("Báo cáo kín");
  await sheet(page).getByRole("button", { name: "Bỏ qua báo cáo" }).click();
  const sending = page.waitForRequest((r) => r.method() === "POST" && (r.postData() ?? "").includes('"dismiss"'));
  await sheet(page).getByRole("button", { name: "Bỏ qua báo cáo" }).click();
  const headers = (await sending).headers();
  await expect(sheet(page).getByText("báo cáo chưa xem")).toHaveCount(0);

  const plain = await browser.newContext({ baseURL });
  await signIn(plain, owner);
  const send = async (change: object) => (await plain.request.post("/quan-tri/dam-cuoi", { data: JSON.stringify([{ id, ...change }]), headers: { "next-action": headers["next-action"]!, "content-type": headers["content-type"]!, accept: "text/x-component", origin: baseURL! } })).text();
  await send({ change: "lock", reason: "khac" });
  await send({ change: "unlist" });
  expect(await read(id)).toMatchObject({ locked_reason: null, listed_at: expect.any(String) });
  expect((await (await directClient(owner)).from("reports").select("note")).data ?? []).toEqual([]);
});

test("người dùng tự xoá tài khoản: thiệp, ảnh, câu trả lời đều mất, link không còn", async ({ page, context }) => {
  const { owner, id, slug } = await invitation();
  await db.from("rsvps").insert({ id: randomUUID(), wedding_id: id, guest_name: "Khách", side: "groom", attending: false, party_size: 0 }).throwOnError();
  expect(await photos(id)).toBe(1);
  await signIn(context, owner);
  await page.goto("/dang-nhap");
  await page.getByRole("button", { name: "Xoá tài khoản" }).click();
  const ask = page.getByRole("group", { name: "Xác nhận xoá tài khoản" });
  await expect(ask).toContainText("Khương");
  await ask.scrollIntoViewIfNeeded();
  await shot(page, "xoa");
  await ask.getByRole("button", { name: "Giữ lại tài khoản" }).click();
  expect(await read(id)).not.toBeNull();
  await page.getByRole("button", { name: "Xoá tài khoản" }).click();
  await ask.getByRole("button", { name: "Xoá hẳn tài khoản" }).click();
  await expect(page.getByText("Đã xoá tài khoản và mọi thiệp của bạn.")).toBeVisible();
  expect(await read(id)).toBeNull();
  expect(await photos(id)).toBe(0);
  expect((await db.from("rsvps").select("id").eq("wedding_id", id)).data).toEqual([]);
  expect((await db.auth.admin.getUserById(owner.id)).data.user).toBeNull();
  expect((await page.goto(`/${slug}`))!.status()).toBe(404);
  await page.goto("/dang-nhap");
  await expect(page.getByRole("button", { name: /Google/ })).toBeVisible();
});

test("quản trị xoá tài khoản khác; tài khoản có quyền quản trị thì phải bỏ quyền trước", async ({ page, context }) => {
  const { owner, id } = await invitation();
  const admin = await createUser({}, true);
  await signIn(context, admin);
  await page.goto("/dang-nhap");
  await expect(page.getByRole("button", { name: "Đăng xuất" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Xoá tài khoản" })).toHaveCount(0);

  const other = await createUser({}, true);
  await page.goto(`/quan-tri/tai-khoan?q=${encodeURIComponent(other.email)}`);
  await page.getByRole("button", { name: other.email }).click();
  await expect(sheet(page).getByRole("button", { name: "Bỏ quyền quản trị" })).toBeVisible();
  await expect(sheet(page).getByRole("button", { name: "Xoá tài khoản" })).toHaveCount(0);

  await page.goto(`/quan-tri/tai-khoan?q=${encodeURIComponent(owner.email)}`);
  await page.getByRole("button", { name: owner.email }).click();
  await sheet(page).getByRole("button", { name: "Xoá tài khoản" }).click();
  await expect(sheet(page)).toContainText("cùng 1 đám cưới");
  const sending = page.waitForRequest((r) => r.method() === "POST" && (r.postData() ?? "").includes('"delete"'));
  await sheet(page).getByRole("button", { name: "Xoá tài khoản" }).click();
  const { headers } = { headers: (await sending).headers() };
  await expect(page.getByRole("status").filter({ hasText: `Đã xoá tài khoản ${owner.email}` })).toBeVisible();
  await expect(page.getByRole("button", { name: owner.email })).toHaveCount(0);
  expect(await read(id)).toBeNull();
  expect(await photos(id)).toBe(0);

  // Gọi thẳng máy chủ cũng không xoá được quản trị khác hay chính mình.
  for (const target of [other, admin]) {
    await context.request.post("/quan-tri/tai-khoan", { data: JSON.stringify([{ id: target.id, change: "delete" }]), headers: { "next-action": headers["next-action"]!, "content-type": headers["content-type"]!, accept: "text/x-component", origin: "http://localhost:3100" } });
    expect((await db.auth.admin.getUserById(target.id)).data.user).not.toBeNull();
  }
});
