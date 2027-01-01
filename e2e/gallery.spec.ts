import { expect, test } from "@playwright/test";
import { currentTemplate, templateIds } from "./templates";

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
  await expect(currentTemplate(page)).toHaveText("Vườn Sớm");
});

test("lọc theo phong cách giữ tên đã nhập, số trang sai và link lọc cũ vẫn mở được", async ({ page }) => {
  await page.goto("/mau-thiep?trang=99");
  const items = page.getByRole("region", { name: "Danh sách mẫu" }).getByRole("listitem");
  await expect(items).toHaveCount(templateIds.length);
  const filter = page.getByRole("navigation", { name: "Lọc theo phong cách" });
  await filter.getByRole("link", { name: /Truyền thống/ }).click();
  await expect(page).toHaveURL(/loc=truyen-thong/);
  await page.getByLabel("Chú rể").fill("Nguyễn Hoàng Phước Khương");
  await expect(items.getByRole("heading")).toHaveText(["Song Hỷ", "Trầu Cau", "Phượng Hoàng", "Phụng Vũ", "Long Phụng"]);
  await expect(filter.getByRole("link", { name: /Truyền thống/ })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("img", { name: /Phước Khương/ })).toHaveCount(5);
  // Mỗi mẫu thuộc đúng một nhóm, nên các nhóm cộng lại đủ cả kho.
  let sum = 0;
  for (const name of ["Truyền thống", "Nhẹ nhàng", "Sang trọng"]) {
    const link = filter.getByRole("link", { name });
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "page");
    const count = Number((await link.textContent())!.match(/(\d+) mẫu/)![1]);
    await expect(items).toHaveCount(count);
    sum += count;
  }
  expect(sum).toBe(templateIds.length);
  await filter.getByRole("link", { name: /Tất cả/ }).click();
  await expect(page.getByRole("img", { name: /Phước Khương/ })).toHaveCount(templateIds.length);
  // Chưa quá hai mươi bốn mẫu nên chưa cần thanh phân trang.
  await expect(page.getByRole("navigation", { name: "Các trang mẫu thiệp" })).toHaveCount(0);
  await page.goto("/mau-thiep?goi=mien-phi");
  await expect(items).toHaveCount(1);
  await expect(filter.getByRole("link", { name: /Miễn phí/ })).toHaveAttribute("aria-current", "page");
  // Nhóm chưa có mẫu thì không có ô lọc, nhưng link cũ vẫn mở được và chỉ đường quay lại.
  await expect(filter.getByRole("link", { name: "Rực rỡ" })).toHaveCount(0);
  await page.goto("/mau-thiep?loc=ruc-ro");
  await page.getByRole("link", { name: "Xem tất cả mẫu" }).click();
  await expect(items).toHaveCount(templateIds.length);
});

test("không cuộn ngang, mẫu lạ trả về 404", async ({ page, request }) => {
  for (const path of ["/mau-thiep", "/mau-thiep/song-hy"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
  }
  // Tên mẫu dài không chạm vào nút bên cạnh, tên nhóm không tràn khỏi ô lọc.
  await page.goto("/mau-thiep");
  const gaps = await page.getByRole("region", { name: "Danh sách mẫu" }).getByRole("listitem").evaluateAll((items) => items.map((li) => {
    const name = document.createRange();
    name.selectNodeContents(li.querySelector("h2")!);
    return li.querySelector("a[href='/tao-thiep']")!.getBoundingClientRect().left - name.getBoundingClientRect().right;
  }));
  expect(Math.min(...gaps)).toBeGreaterThanOrEqual(0);
  expect(await page.getByRole("navigation", { name: "Lọc theo phong cách" }).getByRole("link").evaluateAll((all) => all.filter((a) => a.scrollWidth > a.clientWidth).length)).toBe(0);
  expect((await request.get("/mau-thiep/khong-co")).status()).toBe(404);
});
