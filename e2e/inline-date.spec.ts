import { expect, test, type Page } from "@playwright/test";

const invitation = (page: Page) => page.getByRole("article", { name: /^Thiệp cưới/ });
const dialog = (page: Page) => page.getByRole("dialog");
const saved = (page: Page) => expect(page.getByText("Đã lưu trên máy này")).toBeVisible();

test.beforeEach(async ({ page }) => {
  await page.goto("/tao-thiep");
  await saved(page);
  const tab = page.getByRole("button", { name: "Xem", exact: true });
  if (await tab.isVisible()) await tab.click();
});

test("đổi ngày cưới trên bìa: âm lịch và form đổi theo, cả ba mẫu đều bấm được", async ({ page }) => {
  await invitation(page).getByRole("button", { name: "Đổi ngày trên thiệp: Chủ nhật, 17.10.2027" }).first().click();
  await expect(dialog(page).getByRole("heading", { name: "Ngày cưới" })).toBeVisible();
  await expect(dialog(page).getByLabel("Ngày", { exact: true })).toBeFocused();
  await expect(dialog(page).getByLabel("Giờ")).toHaveCount(0);
  await dialog(page).getByLabel("Ngày", { exact: true }).fill("2028-02-05");
  await expect(dialog(page)).toContainText("Ngày 11 tháng 1 năm Mậu Thân");
  await dialog(page).getByRole("button", { name: "Xong" }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(invitation(page)).toContainText("Thứ bảy, 05.02.2028");
  await expect(page.locator("#phan-couple input[type=date]")).toHaveValue("2028-02-05");
  await saved(page);
  await page.reload();
  await saved(page);
  await expect(page.locator("#phan-couple input[type=date]")).toHaveValue("2028-02-05");
  for (const [name, shown] of [["Rượu Vang", "05.02.2028"], ["Vườn Sớm", "Thứ bảy, 05.02.2028"]] as const) {
    const edit = page.getByRole("button", { name: "Sửa", exact: true });
    if (await edit.isVisible()) await edit.click();
    await page.locator("label", { hasText: name }).click();
    const view = page.getByRole("button", { name: "Xem", exact: true });
    if (await view.isVisible()) await view.click();
    await invitation(page).getByRole("button", { name: `Đổi ngày trên thiệp: ${shown}` }).first().click();
    await expect(dialog(page).getByLabel("Ngày", { exact: true })).toHaveValue("2028-02-05");
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toHaveCount(0);
  }
});

test("đổi giờ và ngày một lễ: hộp giữ đúng lễ dù thứ tự thay đổi, chỉ lễ đó đổi", async ({ page }) => {
  const items = invitation(page).locator("li", { hasText: "âm lịch" });
  await expect(items.first()).toContainText("Lễ vu quy");
  await items.first().getByRole("button", { name: "Đổi giờ trên thiệp: 09:00" }).click();
  await expect(dialog(page).getByRole("heading", { name: "Lễ vu quy" })).toBeVisible();
  await expect(dialog(page).getByLabel("Giờ")).toBeFocused();
  await dialog(page).getByLabel("Giờ").fill("07:30");
  await dialog(page).getByLabel("Ngày", { exact: true }).fill("2027-10-20");
  await expect(dialog(page).getByRole("heading", { name: "Lễ vu quy" })).toBeVisible();
  await dialog(page).getByRole("button", { name: "Xong" }).click();
  await expect(items.last()).toContainText("Lễ vu quy");
  await expect(items.last()).toContainText("07:30");
  await expect(items.last()).toContainText("20.10.2027");
  await expect(items.first()).toContainText("10:00");
});

test("xoá giờ thì vẫn có chỗ thêm lại, khách không thấy chỗ trống", async ({ page }) => {
  await invitation(page).getByRole("button", { name: "Đổi giờ trên thiệp: 09:00" }).click();
  await dialog(page).getByLabel("Giờ").fill("");
  await dialog(page).getByRole("button", { name: "Xong" }).click();
  await expect(invitation(page).getByRole("button", { name: "Đổi giờ trên thiệp: chưa có" })).toHaveText("Thêm giờ");
  await saved(page);
  await page.goto("/tao-thiep/xem");
  await expect(invitation(page)).toContainText("Lễ vu quy");
  await expect(invitation(page)).not.toContainText("Thêm giờ");
  await expect(invitation(page).getByRole("button", { name: /Đổi (ngày|giờ)/ })).toHaveCount(0);
});
