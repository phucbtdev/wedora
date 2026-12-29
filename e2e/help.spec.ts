import { expect, test } from "@playwright/test";
import { site, zaloLink } from "../src/lib/site";

for (const path of ["/", "/mau-thiep", "/cap-doi", "/tao-thiep", "/khach-moi", "/dang-nhap", "/quan-ly-thiep"]) {
  test(`${path} có nút hỗ trợ bấm được, mở Zalo ở tab mới`, async ({ page }) => {
    test.skip(!site.zalo, "Chưa có số Zalo");
    await page.goto(path);
    const help = page.getByRole("link", { name: "Hỗ trợ qua Zalo" });
    await expect(help).toHaveAttribute("href", zaloLink!);
    await expect(help).toHaveAttribute("target", "_blank");
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await expect(help).toBeInViewport({ ratio: 1 });
    const box = (await help.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    await help.click({ trial: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("trang xem thử thiệp không có nút hỗ trợ của Wedora", async ({ page }) => {
  await page.goto("/mau-thiep/song-hy");
  await expect(page.getByRole("link", { name: "Hỗ trợ qua Zalo" })).toHaveCount(0);
});
