import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { sampleWedding } from "../src/lib/sample-wedding";
import { createUser, directClient, hasLocalSupabase, needSupabase, newSlug, secret, signIn, url } from "./supabase";

test.skip(!hasLocalSupabase, needSupabase);

const sheet = (page: Page) => page.getByRole("dialog");
const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

/** Một đám cưới đã xuất bản, có link cũ, tài khoản mừng cưới và một câu trả lời của khách. */
async function publishedWedding(groom: string) {
  const owner = await createUser();
  const db = createClient(url, secret);
  const { data: wedding } = await db.from("weddings").insert({ owner_id: owner.id }).select("id").single().throwOnError();
  const content = { ...sampleWedding, groom: { ...sampleWedding.groom, displayName: groom }, gifts: [{ id: "g", owner: "Chủ Tài Khoản Kín", bank: "Ngân hàng", account: "999888777666" }] };
  const old = newSlug();
  const slug = newSlug();
  for (const [i, s] of [old, slug].entries()) {
    await db.rpc("publish_invitation", { p_owner_id: owner.id, p_base_revision: i, p_slug: s, p_template_id: "song-hy", p_content: content }).throwOnError();
  }
  const rsvp = { wedding_id: wedding!.id, side: "groom", attending: false, party_size: 0 };
  await db.from("rsvps").insert([{ ...rsvp, id: randomUUID(), guest_name: "Khách Bí Mật" }, { ...rsvp, id: randomUUID(), guest_name: "Khách Đã Xoá", deleted_at: new Date().toISOString() }]).throwOnError();
  return { owner, old, slug, db, id: wedding!.id as string };
}

test("chỉ quản trị vào được: chưa đăng nhập, người thường và người tự nhận là quản trị đều bị chặn, kể cả khi gọi thẳng máy chủ", async ({ page, context, browser, baseURL }) => {
  await page.goto("/quan-tri");
  await expect(page.getByText("Hãy đăng nhập bằng tài khoản quản trị")).toBeVisible();

  const { owner } = await publishedWedding("Khương");
  const adminContext = await browser.newContext({ baseURL });
  await signIn(adminContext, await createUser({}, true));
  const admin = await adminContext.newPage();
  const calls: { headers: Record<string, string>; body: string }[] = [];
  admin.on("request", (r) => { if (r.method() === "POST" && r.headers()["next-action"]) calls.push({ headers: r.headers(), body: r.postData() ?? "" }); });
  const answers: string[] = [];
  admin.on("response", async (r) => { if (r.request().method() === "POST") answers.push(await r.text().catch(() => "")); });
  await admin.goto(`/quan-tri/dam-cuoi?q=${encodeURIComponent(owner.email)}`);
  await admin.getByRole("button", { name: "Khương & Ngọc Tiền" }).click();
  await expect(sheet(admin).getByText("Khách trả lời")).toBeVisible();
  await expect.poll(() => answers.filter((a) => a.includes(owner.email)).length).toBeGreaterThanOrEqual(2);
  await admin.goto("/quan-tri");
  await expect(admin.getByText("Thiệp đang mở")).toBeVisible();
  // Dữ liệu gửi về máy của quản trị cũng không có thông tin của khách.
  expect(answers.join()).not.toMatch(/Khách Bí Mật|999888777666|Chủ Tài Khoản Kín/);

  const plain = await createUser();
  const direct = await directClient(plain);
  await direct.auth.updateUser({ data: { role: "admin", app_metadata: { role: "admin" } } });
  await signIn(context, plain);
  await page.goto("/quan-tri/dam-cuoi");
  await expect(page.getByText("Tài khoản này không có quyền quản trị")).toBeVisible();
  await page.goto("/");
  await page.getByRole("button", { name: "Tài khoản" }).click();
  await expect(page.getByRole("link", { name: "Quản trị Wedora" })).toHaveCount(0);
  expect(calls.length).toBeGreaterThanOrEqual(4);
  const replay = async (as: Page, { headers, body }: (typeof calls)[number]) =>
    (await as.request.post("/quan-tri/dam-cuoi", { data: body, headers: { "next-action": headers["next-action"]!, "content-type": headers["content-type"]!, accept: "text/x-component", origin: baseURL! } })).text();
  // Đối chứng: cùng yêu cầu đó, quản trị nhận được dữ liệu.
  const own = (await Promise.all(calls.map((c) => replay(admin, c)))).join();
  for (const expected of [owner.email, '"visible"', '"items"']) expect(own).toContain(expected);
  for (const call of calls) {
    const text = await replay(page, call);
    expect(text).not.toContain(owner.email);
    expect(text).not.toContain('"visible"');
    expect(text).not.toContain('"items"');
  }
});

test("tìm theo tên, email, link cũ; lọc trạng thái; xem chi tiết", async ({ page, context }) => {
  const groom = `Đỗ${randomUUID().slice(0, 6)}`;
  const { owner, old, slug, db, id } = await publishedWedding(groom);
  await signIn(context, await createUser({}, true));
  await page.goto("/");
  await page.getByRole("button", { name: "Tài khoản" }).click();
  await page.getByRole("link", { name: "Quản trị Wedora" }).click();
  await expect(page.getByRole("heading", { name: "Tổng quan" })).toBeVisible();
  await expect(page.getByText("Thiệp đang mở")).toBeVisible();
  await noSideScroll(page);

  const link = page.getByRole("navigation", { name: "Menu quản trị" }).getByRole("link", { name: "Khách hàng" });
  await link.click();
  await expect(page.getByRole("heading", { name: "Khách hàng" })).toBeVisible();
  await expect(link).toHaveAttribute("aria-current", "page");

  const couple = page.getByRole("button", { name: `${groom} & Ngọc Tiền` });
  for (const q of [groom, owner.email, slug, `http://localhost:3100/${old}`]) {
    await page.getByLabel("Tìm đám cưới").fill(q);
    await page.getByRole("button", { name: "Tìm", exact: true }).click();
    // Kết quả lần tìm trước giống hệt, nên phải đợi trang đổi xong.
    await expect(page).toHaveURL((url) => url.searchParams.get("q") === q);
    await expect(page.getByText("1 đám cưới", { exact: true }), q).toBeVisible();
    await expect(couple).toBeVisible();
  }
  await noSideScroll(page);

  await couple.click();
  await expect(sheet(page)).toContainText(`/${slug} (đang dùng)`);
  await expect(sheet(page)).toContainText(`/${old}`);
  await expect(sheet(page)).toContainText("1 câu trả lời");
  await expect(sheet(page)).toContainText("Song Hỷ");
  await expect(sheet(page)).toContainText("Tiệc cưới, 18:00 17/10/2027");
  await expect(sheet(page)).not.toContainText("Khách Bí Mật");
  // Tấm dài hơn màn hình thì cuộn, không được ép các khối lại làm mất dòng cuối.
  expect(await sheet(page).locator("ul").evaluateAll((lists) => lists.filter((l) => l.scrollHeight > l.clientHeight + 1).length)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(sheet(page)).toHaveCount(0);
  await expect(couple).toBeFocused();

  await db.from("weddings").update({ is_visible: false }).eq("id", id).throwOnError();
  await page.getByRole("link", { name: "Đang mở" }).click();
  await expect(page.getByText("Không có đám cưới nào")).toBeVisible();
  await page.getByRole("link", { name: "Tạm ẩn" }).click();
  await expect(couple).toBeVisible();
  await page.getByRole("link", { name: "Chưa xuất bản" }).click();
  await expect(page.getByText("Không có đám cưới nào")).toBeVisible();
  await page.goto("/quan-tri/dam-cuoi?q=%25%22)(&trang=99&trang-thai=la");
  await expect(page.getByText("Không có đám cưới nào")).toBeVisible();
  await page.goto("/quan-tri/dam-cuoi?trang=9999");
  await expect(page.getByText(/^[\d.]+ đám cưới$/)).toBeVisible();
});

test("mất mạng thì báo lỗi và cho thử lại", async ({ page, context }) => {
  await signIn(context, await createUser({}, true));
  await page.goto("/quan-tri");
  await expect(page.getByText("Thiệp đang mở")).toBeVisible();
  let block = true;
  await page.route("**/quan-tri/dam-cuoi*", (r) => (block && r.request().method() === "POST" ? r.abort() : r.continue()));
  await page.getByRole("link", { name: "Xem tất cả đám cưới" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Không tải được dữ liệu" })).toBeVisible();
  block = false;
  await page.getByRole("button", { name: "Thử lại" }).click();
  await expect(page.getByText(/^[\d.]+ đám cưới$/)).toBeVisible();
});

test("tên và email dài không làm bảng xuống dòng hay tràn ngang", async ({ page, context }) => {
  const groom = `Nguyễn Hoàng Phước Khương ${randomUUID().slice(0, 8)}`;
  const { owner } = await publishedWedding(groom);
  await signIn(context, await createUser({}, true));
  for (const width of [1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["dam-cuoi", "tai-khoan"]) {
      await page.goto(`/quan-tri/${path}?q=${encodeURIComponent(owner.email)}`);
      const row = page.getByRole("row").filter({ hasText: owner.email });
      await expect(row).toBeVisible();
      expect((await row.boundingBox())!.height, `${path} ở ${width}px`).toBeLessThanOrEqual(68);
      expect(await page.locator("[data-slot=table-container]").evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
      await noSideScroll(page);
    }
  }
});
