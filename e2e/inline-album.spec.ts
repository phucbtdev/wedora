import { expect, test, type Page } from "@playwright/test";
import { pickTemplate } from "./templates";

// Vào thẳng thiệp, không qua màn mở; màn đó có test riêng trong opening.spec.ts.
test.use({ contextOptions: { reducedMotion: "reduce" } });

const invitation = (page: Page) => page.getByRole("article", { name: /^Thiệp cưới/ });
/** Ảnh cưới trên thiệp, cả ảnh xen giữa các phần lẫn ảnh trong album; không tính ảnh bìa. */
const photos = (page: Page) => invitation(page).getByRole("img", { name: /^Ảnh cưới \d+$/ });
const saved = (page: Page) => expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
/** Bề rộng ảnh dùng để nhận ra từng ảnh, vì thứ tự và tên đổi theo vị trí. */
const order = (page: Page) => photos(page).evaluateAll((all) => all.map((i) => Number(i.getAttribute("width"))));

async function addPhotos(page: Page, widths: number[]) {
  const files = await page.evaluate((all) => all.map((w) => {
    const c = document.createElement("canvas");
    c.width = w; c.height = 400;
    const g = c.getContext("2d")!;
    g.fillStyle = `hsl(${w}, 60%, 50%)`;
    g.fillRect(0, 0, w, 400);
    return c.toDataURL("image/png").split(",")[1]!;
  }), widths);
  await page.getByLabel("Chọn ảnh cho thiệp").setInputFiles(files.map((f, i) => ({ name: `${i}.png`, mimeType: "image/png", buffer: Buffer.from(f, "base64") })));
}

test.beforeEach(async ({ page }) => {
  await page.goto("/tao-thiep");
  await saved(page);
  const tab = page.getByRole("button", { name: "Xem", exact: true });
  if (await tab.isVisible()) await tab.click();
});

test("thêm, đổi chỗ, xoá và hoàn tác ảnh ngay trên thiệp; tải lại vẫn còn; khách không thấy nút sửa", async ({ page }) => {
  // Ba ảnh mẫu đổi theo mẫu, và nhường chỗ khi có ảnh thật.
  const sources = () => photos(page).evaluateAll((all) => all.map((i) => i.getAttribute("src")));
  await expect.poll(sources).toEqual([1, 2, 3].map((i) => `/anh-mau/song-hy-${i}.svg`));
  await pickTemplate(page, "Vườn Sớm");
  await expect.poll(sources).toEqual([1, 2, 3].map((i) => `/anh-mau/vuon-som-${i}.svg`));
  await expect(invitation(page).getByRole("button", { name: "Thêm ảnh cưới" })).toBeVisible();
  await addPhotos(page, [300, 310, 320, 330]);
  await expect.poll(() => order(page)).toEqual([300, 310, 320, 330]);

  await invitation(page).getByRole("button", { name: "Sửa ảnh 3 trên thiệp" }).click();
  await invitation(page).getByRole("button", { name: "Đưa ảnh 3 lên trước, trên thiệp" }).click();
  // Thanh sửa đi theo ảnh và vẫn trong tầm nhìn, nên bấm tiếp được ngay.
  const next = invitation(page).getByRole("button", { name: "Đưa ảnh 2 lên trước, trên thiệp" });
  await expect(next).toBeInViewport({ ratio: 1 });
  await next.click();
  await expect.poll(() => order(page)).toEqual([320, 300, 310, 330]);
  const first = invitation(page).getByRole("button", { name: "Đưa ảnh 1 lên trước, trên thiệp" });
  await expect(first).toBeInViewport({ ratio: 1 });
  await expect(first).toHaveAttribute("aria-disabled", "true");
  await expect(first).toBeFocused();

  await invitation(page).getByRole("button", { name: "Sửa ảnh 2 trên thiệp" }).click();
  await expect(invitation(page).getByRole("group", { name: /^Sửa ảnh/ })).toHaveCount(1);
  await invitation(page).getByRole("button", { name: "Xoá ảnh 2 trên thiệp" }).click();
  await expect.poll(() => order(page)).toEqual([320, 310, 330]);
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  await expect.poll(() => order(page)).toEqual([320, 300, 310, 330]);
  await expect(page.locator("#phan-photos img")).toHaveCount(4);

  await saved(page);
  await page.goto("/tao-thiep/xem");
  await expect.poll(() => order(page)).toEqual([320, 300, 310, 330]);
  await expect(invitation(page).getByRole("button", { name: /ảnh/i })).toHaveCount(0);
});

test("ảnh hỏng thì báo ngay trên thiệp; đủ 50 ảnh thì không thêm được nữa", async ({ page }) => {
  await page.getByLabel("Chọn ảnh cho thiệp").setInputFiles({ name: "hong.png", mimeType: "image/png", buffer: Buffer.from("không phải ảnh") });
  await expect(invitation(page).getByRole("alert")).toContainText("Không đọc được hong.png");
  await addPhotos(page, Array.from({ length: 51 }, (_, i) => 100 + i));
  await expect(photos(page)).toHaveCount(50, { timeout: 20_000 });
  await expect(invitation(page).getByRole("alert")).toContainText("tối đa 50 ảnh");
  await expect(invitation(page)).toContainText("Thiệp đã đủ 50 ảnh");
  await expect(invitation(page).getByRole("button", { name: "Thêm ảnh cưới" })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("không có ảnh thì khách không thấy khung ảnh; xoá ảnh mẫu rồi thì tải lại không hiện lại", async ({ page }) => {
  const tab = page.getByRole("button", { name: "Sửa", exact: true });
  if (await tab.isVisible()) await tab.click();
  await page.locator("#phan-photos > summary").click();
  await page.getByRole("button", { name: "Xoá ảnh mẫu" }).click();
  await expect(page.getByRole("button", { name: "Dùng ảnh mẫu" })).toBeVisible();
  await saved(page);
  await page.goto("/tao-thiep/xem");
  await expect(invitation(page)).toContainText("Lễ và tiệc");
  await expect(photos(page)).toHaveCount(0);
});

test("bốn ảnh đầu nằm xen giữa các phần, ảnh thứ năm trở đi vào album", async ({ page }) => {
  // Mỗi phần của thiệp theo thứ tự, kèm số ảnh cưới trong đó.
  const layout = () => invitation(page).locator("[data-part]").evaluateAll((all) => all.map((e) => `${e.getAttribute("data-part")} ${e.querySelectorAll("img[alt^='Ảnh cưới ']").length}`));
  await addPhotos(page, [300, 310, 320, 330, 340, 350]);
  await expect(photos(page)).toHaveCount(6);
  await saved(page);
  await page.goto("/tao-thiep/xem");
  await expect.poll(layout).toEqual(["invitation 0", "photos 1", "families 0", "photos 1", "events 0", "schedule 0", "photos 1", "rsvp 0", "photos 1", "story 0", "photos 2", "wishes 0"]);
  await expect.poll(() => order(page)).toEqual([300, 310, 320, 330, 340, 350]);
});
