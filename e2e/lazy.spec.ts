import { expect, test } from "@playwright/test";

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

test("ảnh nền bìa tải trễ trong kho mẫu, tải ngay ở đầu thiệp", async ({ page }) => {
  await page.goto("/mau-thiep");
  // Mỗi mẫu một tranh; Gạch Bông có thêm giàn hoa giấy, Đêm Paris có thêm khung, Hollywood có thêm lớp màn.
  await expect(page.getByRole("region", { name: "Danh sách mẫu" }).locator("img[loading=lazy]")).toHaveCount(18);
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
