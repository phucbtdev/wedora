import { expect, test } from "@playwright/test";
import { templateIds } from "./templates";

// Vào thẳng thiệp, không qua màn mở; màn đó có test riêng trong opening.spec.ts.
test.use({ contextOptions: { reducedMotion: "reduce" } });

test("hộp xuất bản chỉ tải khi bấm; mất mạng thì báo lỗi, bản nháp vẫn sửa được", async ({ page, context }) => {
  await page.goto("/tao-thiep");
  await expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
  await page.waitForLoadState("networkidle");
  const scripts: string[] = [];
  page.on("request", (r) => { if (r.resourceType() === "script") scripts.push(r.url()); });
  await context.setOffline(true);
  await page.getByRole("button", { name: "Xuất bản thiệp" }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("Chưa mở được phần xuất bản");
  expect(scripts.length).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Đóng" }).click();
  await page.getByLabel("Tên chú rể trên bìa").fill("Hữu Phước");
  await context.setOffline(false);
  await expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Tên chú rể trên bìa")).toHaveValue("Hữu Phước");
  await page.getByRole("button", { name: "Xuất bản thiệp" }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toHaveCount(0);
  await expect(page.getByRole("dialog").getByText("Đang mở phần xuất bản…")).toHaveCount(0);
});

test("kho mẫu hiện ảnh bìa chụp sẵn, chỉ tải phông của mẫu khi sắp nhập tên", async ({ page }) => {
  // Tên các phông trình duyệt đã tải, không tính phông chung của Wedora.
  const own = () => page.evaluate(() => [...document.fonts].filter((f) => f.status !== "unloaded" && !f.family.includes("Be Vietnam Pro")).length);
  await page.goto("/mau-thiep");
  await page.waitForLoadState("networkidle");
  const list = page.getByRole("region", { name: "Danh sách mẫu" });
  // Bốn bìa đầu nằm ở màn hình đầu nên tải ngay.
  await expect(list.locator("img[loading=lazy]")).toHaveCount(templateIds.length - 4);
  await expect(list.locator("img[loading=eager]")).toHaveCount(4);
  expect(await list.locator("img").first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  expect(await own()).toBe(0);
  await page.getByLabel("Chú rể").focus();
  await expect.poll(own).toBeGreaterThan(0);
  await expect(list.locator('img[src^="/bia-mau/"]')).toHaveCount(templateIds.length);
  await page.getByLabel("Chú rể").fill("Hữu Phước");
  await expect(list.locator('img[src^="/bia-mau/"]')).toHaveCount(0);
  await expect(list.getByRole("img", { name: /với tên Hữu Phước/ }).first()).toContainText("Hữu Phước");
});

test("kho mẫu và trang Các cặp đôi được lưu sẵn cho mọi người", async ({ request }) => {
  for (const path of ["/mau-thiep", "/mau-thiep?loc=sang-trong"]) expect((await request.get(path)).headers()["cache-control"], path).toContain("s-maxage");
  expect((await request.get("/cap-doi/abc")).status()).toBe(404);
  expect((await request.get("/cap-doi/1", { maxRedirects: 0 })).headers().location).toBe("/cap-doi");
  expect((await request.get("/cap-doi?trang=99999")).url()).toMatch(/\/cap-doi(\?|$)/);
});

test("ảnh nền bìa tải ngay ở đầu thiệp", async ({ page }) => {
  await page.goto("/mau-thiep/song-hy");
  await expect(page.getByRole("article").locator("img").first()).toHaveAttribute("loading", "eager");
});

test("trang chủ và kho mẫu không tải thư viện Zod trước khi dùng được", async ({ request }) => {
  for (const path of ["/", "/mau-thiep", "/mau-thiep/song-hy"]) {
    const html = await (await request.get(path)).text();
    const scripts = [...new Set([...html.matchAll(/<script[^>]+src="([^"]+\.js[^"]*)"/g)].map((m) => m[1]!))];
    expect(scripts.length).toBeGreaterThan(0);
    for (const src of scripts) expect(await (await request.get(src)).text(), `${path} ${src}`).not.toContain("invalid_type");
  }
});
