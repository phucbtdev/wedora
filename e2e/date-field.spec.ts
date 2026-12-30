import { expect, test } from "@playwright/test";

test("ô ngày cưới cùng cỡ, cùng lề với các ô khác và không dùng kiểu riêng của trình duyệt", async ({ page }) => {
  await page.goto("/tao-thiep");
  const date = page.getByLabel("Ngày cưới", { exact: true });
  const name = page.getByLabel("Tên chú rể trên bìa");
  // Safari trên iPhone chỉ theo cỡ và lề của trang khi `appearance` tắt.
  await expect(date).toHaveCSS("appearance", "none");
  const [a, b, form] = [await date.boundingBox(), await name.boundingBox(), await date.locator("xpath=..").boundingBox()];
  expect([a!.height, a!.x]).toEqual([b!.height, b!.x]);
  expect(a!.width).toBeLessThanOrEqual(form!.width);
  await date.fill("2028-02-29");
  await expect(page.getByLabel("Đổi ngày cưới trên bìa")).toHaveValue("2028-02-29");
});
