import { expect, test } from "@playwright/test";
import { templateIds } from "./templates";

// Vào thẳng thiệp, không qua màn mở; màn đó có test riêng trong opening.spec.ts.
test.use({ contextOptions: { reducedMotion: "reduce" } });

test("kho mẫu: tên theo người dùng từ trang chủ đến trang xem thử và trình sửa", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Chú rể").fill("Hữu Phước");
  await page.getByRole("navigation", { name: "Menu chính" }).getByRole("link", { name: "Mẫu thiệp" }).click();
  await expect(page).toHaveURL(/\/mau-thiep$/);
  await expect(page.getByRole("img", { name: /với tên Hữu Phước và/ })).toHaveCount(templateIds.length);
  await page.getByLabel("Cô dâu").fill("Thuỷ Nghiêng");
  await page.getByRole("link", { name: "Xem thử mẫu Vườn Sớm" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Vườn Sớm" })).toBeVisible();
  await expect(page.getByRole("article", { name: "Thiệp cưới Hữu Phước và Thuỷ Nghiêng" })).toBeVisible();
  await page.getByRole("link", { name: "Dùng mẫu" }).click();
  await expect(page.getByLabel("Tên chú rể trên bìa")).toHaveValue("Hữu Phước");
  await expect(page.getByRole("radio", { name: /Vườn Sớm/ })).toBeChecked();
});

test("lọc theo gói giữ tên đã nhập, số trang sai vẫn mở được", async ({ page }) => {
  await page.goto("/mau-thiep?trang=99");
  const items = page.getByRole("region", { name: "Danh sách mẫu" }).getByRole("listitem");
  await expect(items).toHaveCount(templateIds.length);
  const filter = page.getByRole("navigation", { name: "Lọc theo gói" });
  // Chưa đủ bảy mẫu nên chưa cần bộ lọc; vào bằng link đã lọc thì có để quay lại.
  await expect(filter).toHaveCount(0);
  await page.goto("/mau-thiep?goi=mien-phi");
  await page.getByLabel("Chú rể").fill("Nguyễn Hoàng Phước Khương");
  await expect(items).toHaveCount(1);
  await expect(filter.getByRole("link", { name: /Miễn phí/ })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("img", { name: /Phước Khương/ })).toBeVisible();
  await filter.getByRole("link", { name: /Trọn vẹn/ }).click();
  await expect(items).toHaveCount(templateIds.length - 1);
  await filter.getByRole("link", { name: /Tất cả/ }).click();
  await expect(items).toHaveCount(templateIds.length);
  await expect(page.getByRole("img", { name: /Phước Khương/ })).toHaveCount(templateIds.length);
  // Chưa quá mười hai mẫu nên chưa cần thanh phân trang.
  await expect(page.getByRole("navigation", { name: "Các trang mẫu thiệp" })).toHaveCount(0);
});

test("không cuộn ngang, mẫu lạ trả về 404", async ({ page, request }) => {
  for (const path of ["/mau-thiep", "/mau-thiep/song-hy"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
  }
  expect((await request.get("/mau-thiep/khong-co")).status()).toBe(404);
});
