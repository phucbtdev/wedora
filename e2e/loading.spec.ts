import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { sampleWedding } from "../src/lib/sample-wedding";
import { createUser, hasLocalSupabase, needSupabase, newSlug, secret, signIn, url } from "./supabase";

const loader = (page: Page) => page.locator("[data-loader]");
/** Đang thật sự thấy được, vì logo có mặt sẵn nhưng trong suốt ở nửa giây đầu. */
const opacity = (page: Page) => loader(page).evaluate((e) => Number(getComputedStyle(e).opacity));

test("mở trình sửa khi mạng chậm: logo hiện sau nửa giây, kể cả lúc JavaScript chưa tải; xong thì mất", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((r) => { release = r; });
  await page.route(/\.js(\?|$)/, async (route) => { await held; await route.continue(); });
  await page.goto("/tao-thiep", { waitUntil: "commit" });
  await expect.poll(() => opacity(page)).toBe(1);
  await expect(loader(page).locator("svg")).toBeInViewport({ ratio: 1 });
  release();
  await expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
  await expect(loader(page)).toHaveCount(0);
});

test("bấm Xem thiệp khi mạng chậm: logo hiện trên cả tấm trượt, thiệp mở thì mất", async ({ page, context }) => {
  test.skip(!hasLocalSupabase, needSupabase);
  const user = await createUser({}, true);
  const db = createClient(url, secret);
  const { data: id } = await db.rpc("open_wedding", { p_owner_id: user.id, p_unlimited: true }).throwOnError();
  const slug = newSlug();
  await db.rpc("publish_invitation", { p_owner_id: user.id, p_wedding_id: id, p_base_revision: 0, p_slug: slug, p_template_id: "song-hy", p_content: sampleWedding }).throwOnError();
  await signIn(context, user);
  await page.goto("/quan-ly-thiep");
  await page.getByRole("region", { name: "Danh sách thiệp" }).locator("button[aria-haspopup]:visible").first().click();
  let release = () => {};
  const held = new Promise<void>((r) => { release = r; });
  await page.route((u) => u.pathname === `/${slug}`, async (route) => { await held; await route.continue(); });
  await page.getByRole("dialog").getByRole("link", { name: "Xem thiệp" }).click();
  await expect.poll(() => opacity(page)).toBe(1);
  expect(await loader(page).evaluate((e) => e.matches(":popover-open"))).toBe(true);
  const box = (await loader(page).boundingBox())!;
  expect(Math.abs(box.x + box.width / 2 - page.viewportSize()!.width / 2)).toBeLessThan(10);
  release();
  await expect(page).toHaveURL(new RegExp(`/${slug}$`));
  await expect(page.getByRole("article")).toBeAttached();
  await expect(loader(page)).toHaveCount(0);
});

test("chuyển trang khi phần của trang chưa tải xong: logo hiện ngay trong trang mới", async ({ page }) => {
  // Link Đăng nhập chỉ hiện khi máy chủ trả lời được về tài khoản.
  test.skip(!hasLocalSupabase, needSupabase);
  await page.goto("/khong-co-trang-nay");
  await page.waitForLoadState("networkidle");
  let release = () => {};
  const held = new Promise<void>((r) => { release = r; });
  await page.route(/\.js(\?|$)/, async (route) => { await held; await route.continue(); });
  await page.evaluate(() => { const a = document.querySelector<HTMLAnchorElement>("a[href='/dang-nhap'], a[href='/tao-thiep']"); a!.click(); });
  await expect.poll(() => opacity(page)).toBe(1);
  release();
  await expect(loader(page)).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("trang có sẵn nội dung thì HTML không mở đầu bằng khung chờ", async ({ request }) => {
  for (const path of ["/", "/mau-thiep", "/mau-thiep/song-hy", "/tao-thiep"]) expect(await (await request.get(path)).text(), path).not.toContain('id="S:0"');
});
