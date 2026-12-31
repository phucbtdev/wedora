import { expect, test, type Page } from "@playwright/test";
import { pickTemplate } from "./templates";

// Vào thẳng thiệp, không qua màn mở; màn đó có test riêng trong opening.spec.ts.
test.use({ contextOptions: { reducedMotion: "reduce" } });

const invitation = (page: Page) => page.getByRole("article", { name: /^Thiệp cưới/ });
const saved = (page: Page) => expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
const switchTab = async (page: Page, name: "Sửa" | "Xem") => {
  const tab = page.getByRole("button", { name, exact: true });
  if (await tab.isVisible()) await tab.click();
};
const opened = (page: Page) => page.evaluate(() => (window as unknown as { pickers: number }).pickers);
const open = async (page: Page) => {
  await page.addInitScript(() => {
    const w = window as unknown as { pickers: number };
    w.pickers = 0;
    HTMLInputElement.prototype.showPicker = () => { w.pickers += 1; };
  });
  await page.goto("/tao-thiep");
  await saved(page);
  await switchTab(page, "Xem");
};

test("bấm vào ngày giờ chỉ mở bộ chọn của máy, không có hộp nào chồng lên", async ({ page, browser, baseURL }) => {
  await open(page);
  // Bấm vào chính chữ trên thiệp, như người dùng làm.
  const shown = invitation(page).getByText("Chủ nhật, 17.10.2027").first();
  await shown.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const box = (await shown.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  // Máy có chuột thì trang tự mở; máy cảm ứng thì hệ điều hành mở, trang không được mở thêm.
  expect(await opened(page)).toBe(await page.evaluate(() => (matchMedia("(pointer: fine)").matches ? 1 : 0)));
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByLabel("Đổi ngày cưới trên bìa")).toBeFocused();

  // Điện thoại tự mở bộ chọn khi chạm, nên trang không được mở thêm lần nữa.
  const phone = await (await browser.newContext({ baseURL, isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } })).newPage();
  await open(phone);
  await phone.getByLabel("Đổi giờ Lễ vu quy").tap();
  await expect(phone.getByLabel("Đổi giờ Lễ vu quy")).toBeFocused();
  expect(await opened(phone)).toBe(0);
  await expect(phone.getByRole("dialog")).toHaveCount(0);
});

test("đổi ngày cưới trên bìa: âm lịch và form đổi theo, cả ba mẫu đều đổi được", async ({ page }) => {
  await open(page);
  await page.getByLabel("Đổi ngày cưới trên bìa").fill("2028-02-05");
  await expect(invitation(page)).toContainText("Thứ bảy, 05.02.2028");
  await expect(invitation(page)).toContainText("Ngày 11 tháng 1 năm Mậu Thân");
  await expect(page.locator("#phan-couple input[type=date]")).toHaveValue("2028-02-05");
  await saved(page);
  await page.reload();
  await saved(page);
  await expect(page.locator("#phan-couple input[type=date]")).toHaveValue("2028-02-05");
  for (const [name, date, shown] of [["Rượu Vang", "2028-03-01", "01.03.2028"], ["Vườn Sớm", "2028-04-02", "Chủ nhật, 02.04.2028"]] as const) {
    await switchTab(page, "Sửa");
    await pickTemplate(page, name);
    await switchTab(page, "Xem");
    await page.getByLabel("Đổi ngày cưới trên bìa").fill(date);
    await expect(invitation(page)).toContainText(shown);
  }
});

test("đổi giờ và ngày một lễ: các lễ xếp lại, chỉ lễ đó đổi", async ({ page }) => {
  await open(page);
  const items = invitation(page).locator("li", { hasText: "âm lịch" });
  await expect(items.first()).toContainText("Tư gia nhà gái");
  await page.getByLabel("Đổi giờ Lễ vu quy").fill("07:30");
  await page.getByLabel("Đổi ngày Lễ vu quy").fill("2027-10-20");
  // Đang chọn thì lễ đứng yên và ô không mất con trỏ, rời ô mới xếp lại.
  await expect(items.first()).toContainText("20.10.2027");
  await expect(page.getByLabel("Đổi ngày Lễ vu quy")).toBeFocused();
  await page.getByLabel("Đổi ngày Lễ vu quy").blur();
  await expect(items.last()).toContainText("Tư gia nhà gái");
  await expect(items.last()).toContainText("07:30");
  await expect(items.last()).toContainText("20.10.2027");
  await expect(items.first()).toContainText("10:00");
});

test("gõ ngày bằng bàn phím: năm gõ dở không bị ghi vào thiệp", async ({ page }) => {
  await open(page);
  await page.getByLabel("Đổi ngày cưới trên bìa").focus();
  await page.keyboard.type("10172");
  await expect(invitation(page)).toContainText("Chủ nhật, 17.10.2027");
  await page.keyboard.type("028");
  await expect(invitation(page)).toContainText("Thứ ba, 17.10.2028");
});

test("xoá giờ thì vẫn có chỗ thêm lại, khách không thấy chỗ trống", async ({ page }) => {
  await open(page);
  await page.getByLabel("Đổi giờ Lễ vu quy").fill("");
  await expect(invitation(page).getByText("Thêm giờ")).toBeVisible();
  await saved(page);
  await page.goto("/tao-thiep/xem");
  await expect(invitation(page)).toContainText("Lễ vu quy");
  await expect(invitation(page)).not.toContainText("Thêm giờ");
  await expect(invitation(page).locator("input[type=date], input[type=time]")).toHaveCount(0);
});
