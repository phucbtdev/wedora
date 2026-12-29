import { expect, test, type Page } from "@playwright/test";
import { site } from "../src/lib/site";

/** Phần tử có chữ nào tràn ra ngoài khung bìa thiệp không. */
const overflowingCovers = (page: Page) =>
  page.locator('[role="img"][aria-label^="Mẫu"]').evaluateAll((covers) =>
    covers.flatMap((cover) => {
      const frame = cover.firstElementChild!.firstElementChild!.firstElementChild as HTMLElement;
      const rotated = !!cover.closest('[class*="rotate"]');
      const box = frame.getBoundingClientRect();
      return rotated ? [] : [...frame.querySelectorAll("p, span")]
        .filter((el) => {
          const r = document.createRange();
          r.selectNodeContents(el);
          const t = r.getBoundingClientRect();
          return t.left < box.left - 1 || t.right > box.right + 1 || t.bottom > box.bottom + 1;
        })
        .map((el) => el.textContent);
    }),
  );

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("tên vừa nhập hiện trên mọi mẫu, kể cả tên dài", async ({ page }) => {
  await page.getByLabel("Chú rể").fill("Nguyễn Hoàng Phước Khương");
  await page.getByLabel("Cô dâu").fill("Công Tằng Tôn Nữ Thuỷ Nghiêng");
  await expect(page.getByRole("img", { name: /Phước Khương và Công Tằng/ })).toHaveCount(6);
  expect(await overflowingCovers(page)).toEqual([]);
  await page.getByLabel("Chú rể").fill("");
  await expect(page.getByRole("img", { name: /với tên Chú rể/ })).toHaveCount(6);
});

test("bìa thiệp không bị khung chứa ép hẹp", async ({ page }) => {
  const cut = await page.locator('[role="img"][aria-label^="Mẫu"]').evaluateAll((covers) =>
    covers.filter((c) => (c.parentElement as HTMLElement).offsetWidth < (c.firstElementChild as HTMLElement).offsetWidth).length,
  );
  expect(cut).toBe(0);
});

test("không cuộn ngang", async ({ page }) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("menu đưa đến đúng phần", async ({ page }) => {
  const nav = page.getByRole("navigation", { name: "Menu chính" });
  for (const [label, id] of [["Bảng giá", "bang-gia"], ["Liên hệ", "lien-he"]] as const) {
    await nav.getByRole("link", { name: label }).click();
    await expect(page.locator(`#${id}`)).toBeInViewport();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
  }
});

test("mọi link nội bộ đều mở được", async ({ page, request }) => {
  const hrefs = await page.locator("a[href^='/']").evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!))]);
  for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);
});

test("form liên hệ báo lỗi tại ô, giữ nội dung và không báo thành công giả", async ({ page }) => {
  test.skip(!!site.zalo, "Có số Zalo thì nút chat thay cho form");
  await page.getByLabel("Tên của bạn").fill("Lan");
  await page.getByRole("button", { name: "Gửi câu hỏi" }).click();
  await expect(page.getByText("Hãy nhập câu hỏi của bạn.")).toBeVisible();
  await expect(page.getByLabel("Tên của bạn")).toHaveValue("Lan");
  await page.getByLabel("Email hoặc số điện thoại").fill("lan@example.com");
  await page.getByLabel("Nội dung").fill("Mẫu Song Hỷ có đổi màu được không?");
  await page.getByRole("button", { name: "Gửi câu hỏi" }).click();
  await expect(page.getByRole("status")).toContainText("chưa được gửi");
});

test("nút lên đầu trang chỉ hiện khi đã cuộn xuống, bấm thì về đầu và ẩn đi", async ({ page }) => {
  const button = page.getByRole("button", { name: "Lên đầu trang" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(button).toHaveCount(0);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect(button).toBeInViewport({ ratio: 1 });
  const footer = (await page.locator("footer").evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().toJSON(); })) as DOMRect;
  const box = (await button.boundingBox())!;
  expect(footer.bottom <= box.y || footer.right <= box.x, "không che chữ cuối trang").toBe(true);
  await button.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(button).toHaveCount(0);
  await expect(page.locator("[data-site-header] a").first()).toBeFocused();
});
