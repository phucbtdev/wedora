import { expect, test, type Page } from "@playwright/test";
import { templateList } from "./templates";

const invitation = (page: Page) => page.getByRole("article", { name: /^Thiệp cưới/ });
const sounding = (page: Page) => page.evaluate(() => [...document.querySelectorAll("audio")].filter((a) => !a.paused && a.currentTime > 0).map((a) => new URL(a.src).pathname));

const openCard = (page: Page) => page.getByRole("button", { name: "Mở thiệp" }).click();

test("nhạc không tự phát hay tự tải; bấm thì phát, bấm lại thì tắt; nút luôn trong tầm nhìn", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => { if (r.url().includes("/nhac/")) requests.push(r.url()); });
  await page.goto("/mau-thiep/song-hy");
  await page.waitForLoadState("networkidle");
  expect(requests).toEqual([]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const on = page.getByRole("button", { name: "Bật nhạc" });
  await expect(on).toBeInViewport({ ratio: 1 });
  await on.click();
  await expect.poll(() => sounding(page)).toEqual(["/nhac/tram-nam.mp3"]);
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
  const off = page.getByRole("button", { name: "Tắt nhạc" });
  await expect(off).toBeInViewport({ ratio: 1 });
  await off.click();
  await expect(on).toBeVisible();
  expect(await sounding(page)).toEqual([]);
});

test("nhạc không tải được thì báo và cho thử lại", async ({ page }) => {
  await page.route("**/nhac/*", (r) => r.abort());
  await page.goto("/mau-thiep/vuon-som");
  await openCard(page);
  const retry = page.getByRole("button", { name: "Thử lại nhạc" });
  await expect(retry).toBeVisible();
  await page.unroute("**/nhac/*");
  await retry.click();
  await expect.poll(() => sounding(page)).toEqual(["/nhac/nang-som.mp3"]);
});

test("đổi nhạc, tắt nhạc và tắt hiệu ứng trong trình sửa", async ({ page }) => {
  await page.goto("/tao-thiep");
  const saved = () => expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
  await saved();
  const form = page.locator("#phan-mood");
  await form.locator("summary").click();
  await page.locator("label", { hasText: "Vườn Sớm" }).click();
  await expect(form.locator("audio")).toHaveAttribute("src", "/nhac/nang-som.mp3");
  await form.getByRole("radio", { name: /Đêm tiệc/ }).check();
  await form.getByRole("button", { name: "Bật nhạc" }).click();
  await expect.poll(() => sounding(page)).toEqual(["/nhac/dem-tiec.mp3"]);
  await form.getByRole("radio", { name: /Không có nhạc/ }).check();
  expect(await sounding(page)).toEqual([]);
  await form.getByLabel("Hiệu ứng chuyển động").uncheck();
  await saved();
  await page.goto("/tao-thiep/xem");
  await expect(invitation(page)).toContainText("Lễ và tiệc");
  await expect(invitation(page).locator("audio, [data-cover-effect], [data-edge-effect], [data-opening]")).toHaveCount(0);
  await expect(invitation(page)).not.toHaveAttribute("data-reveal");
});

test("mỗi mẫu có hiệu ứng riêng; chữ không bao giờ bị mờ; giảm chuyển động thì tắt", async ({ page }) => {
  for (const { id, effect } of templateList) {
    await page.goto(`/mau-thiep/${id}`);
    await openCard(page);
    const layer = invitation(page).locator(`[data-cover-effect=${effect}]`);
    await expect(layer).toBeInViewport();
    // Hiệu ứng đi theo khách tới cuối thiệp, và nằm dưới chữ.
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await expect(layer).toBeInViewport();
    expect(await layer.evaluate((el) => el.getAnimations({ subtree: true }).every((a) => Number.isFinite(a.effect!.getComputedTiming().endTime)))).toBe(true);
    expect(await layer.evaluate((el) => Number(getComputedStyle(el.parentElement!).zIndex) < Number(getComputedStyle(document.querySelector("article footer p")!.parentElement!).zIndex))).toBe(true);
  }
  const items = invitation(page).locator(".reveal");
  // Safari từng giữ hiệu ứng ở điểm đầu, nên cả chữ chưa cuộn tới cũng phải rõ.
  expect(await items.evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== "1").length)).toBe(0);
  for (const item of await items.all()) {
    await item.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => item.evaluate((el) => getComputedStyle(el).transform)).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(invitation(page).locator("[data-cover-effect]")).toBeHidden();
  expect(await items.first().evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
});
