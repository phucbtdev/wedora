import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { sampleWedding } from "../src/lib/sample-wedding";
import { createUser, hasLocalSupabase, needSupabase, newSlug, secret, url } from "./supabase";

const openButton = (page: Page) => page.getByRole("button", { name: "Mở thiệp" });
const scroll = async (page: Page) => {
  await page.mouse.move(150, 400);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(200);
  return page.evaluate(() => window.scrollY);
};
const sounding = (page: Page) => page.evaluate(() => [...document.querySelectorAll("audio")].some((a) => !a.paused && a.currentTime > 0));

async function publish() {
  const { id } = await createUser();
  const db = createClient(url, secret);
  await db.from("weddings").insert({ owner_id: id }).throwOnError();
  const slug = newSlug();
  // Bỏ `opening` để giống thiệp xuất bản trước khi có màn này.
  await db.rpc("publish_invitation", { p_owner_id: id, p_base_revision: 0, p_slug: slug, p_template_id: "song-hy", p_content: { ...sampleWedding, opening: undefined } }).throwOnError();
  return slug;
}

test("mỗi mẫu: chưa mở thì không cuộn được; bấm thì mở, có nhạc, cuộn được", async ({ page }) => {
  for (const id of ["song-hy", "ruou-vang", "vuon-som"]) {
    await page.goto(`/mau-thiep/${id}`);
    await expect(openButton(page)).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("heading", { name: "Lễ và tiệc" })).toBeHidden();
    expect(await scroll(page), id).toBe(0);
    await openButton(page).click();
    await expect(page.getByRole("button", { name: "Tắt nhạc" })).toBeVisible();
    await expect.poll(() => sounding(page)).toBe(true);
    await expect(page.locator("[data-opening]")).toBeHidden();
    await expect(page.getByRole("heading", { name: "Lễ và tiệc" })).toBeVisible();
    expect(await scroll(page), id).toBeGreaterThan(300);
  }
});

test("mở được bằng bàn phím; giảm chuyển động hoặc không có JavaScript thì thấy thiệp ngay", async ({ page, browser, baseURL }) => {
  await page.goto("/mau-thiep/song-hy");
  await openButton(page).press("Enter");
  await expect(page.locator("[data-opening]")).toBeHidden();
  for (const options of [{ reducedMotion: "reduce" as const }, { javaScriptEnabled: false }]) {
    const other = await (await browser.newContext({ baseURL, ...options })).newPage();
    await other.goto("/mau-thiep/song-hy");
    await expect(other.getByRole("heading", { name: "Lễ và tiệc" })).toBeVisible();
    await expect(openButton(other)).toHaveCount(0);
  }
});

test("tắt trong trình sửa thì không còn; tên dài vẫn thấy nút", async ({ page }) => {
  await page.goto("/tao-thiep");
  const saved = () => expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
  await saved();
  await expect(page.locator("[data-opening]")).toHaveCount(0);
  for (const label of ["Tên chú rể trên bìa", "Tên cô dâu trên bìa"]) await page.locator("#phan-couple").getByLabel(label).fill("Nguyễn Hoàng Bảo Khương Thuỷ");
  await saved();
  await page.locator("#phan-mood > summary").click();
  await page.getByRole("link", { name: "Xem thử như khách" }).click();
  await expect(openButton(page)).toBeInViewport({ ratio: 1 });
  await openButton(page).click();
  await expect.poll(() => page.evaluate(() => window.scrollY), "bìa hiện từ đầu").toBe(0);
  await page.goto("/tao-thiep");
  await saved();
  await page.locator("#phan-mood > summary").click();
  await page.getByLabel("Màn mở thiệp").uncheck();
  await saved();
  await page.goto("/tao-thiep/xem");
  await expect(page.getByRole("heading", { name: "Lễ và tiệc" })).toBeVisible();
  await expect(openButton(page)).toHaveCount(0);
});

test("khách mở thiệp xuất bản từ trước, lần sau vào thẳng; bấm được khi JavaScript chưa tải xong", async ({ page, browser, baseURL }) => {
  test.skip(!hasLocalSupabase, needSupabase);
  const slug = await publish();
  await page.goto(`/${slug}`);
  await openButton(page).click();
  await expect(page.getByLabel("Tên của bạn")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Tên của bạn")).toBeVisible();
  await expect(openButton(page)).toBeHidden();
  await expect(page.getByRole("button", { name: "Bật nhạc" })).toBeVisible();

  // Mạng chậm: giữ JavaScript của trang lại cho đến khi khách đã bấm.
  const slow = await (await browser.newContext({ baseURL })).newPage();
  let release = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  await slow.route("**/_next/static/**/*.js*", async (r) => { await held; await r.continue(); });
  await slow.goto(`/${slug}`, { waitUntil: "commit" });
  await openButton(slow).click();
  await expect.poll(() => sounding(slow)).toBe(true);
  await expect(slow.locator("[data-opening]")).toBeHidden();
  release();
  await expect(slow.getByRole("button", { name: "Tắt nhạc" })).toBeVisible();
  await expect(slow.locator("[data-opening]")).toBeHidden();
});
