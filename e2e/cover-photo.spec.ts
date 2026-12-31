import { expect, test, type Page } from "@playwright/test";
import { pickTemplate, templateNames } from "./templates";

// Vào thẳng thiệp, không qua màn mở; màn đó có test riêng trong opening.spec.ts.
test.use({ contextOptions: { reducedMotion: "reduce" } });

const saved = (page: Page) => expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
const form = (page: Page) => page.locator("#phan-cover");
const onInvitation = (page: Page) => page.locator("section[aria-label='Xem trước'] img[alt^='Ảnh cưới của']");
const showInvitation = async (page: Page) => {
  const tab = page.getByRole("button", { name: "Xem", exact: true });
  if (await tab.isVisible()) await tab.click();
};
async function picture(page: Page, width: number, height: number) {
  const png = await page.evaluate(([w, h]) => {
    const c = document.createElement("canvas");
    c.width = w!; c.height = h!;
    c.getContext("2d")!.fillRect(0, 0, w!, h!);
    return c.toDataURL("image/png").split(",")[1]!;
  }, [width, height]);
  return { name: "bia.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") };
}

test.beforeEach(async ({ page }) => {
  await page.goto("/tao-thiep");
  await saved(page);
});

test("chọn ảnh trong form, chỉnh vị trí, đổi mẫu và tải lại vẫn còn; bỏ ảnh rồi hoàn tác", async ({ page }) => {
  await form(page).locator("summary").click();
  await form(page).getByLabel("Chọn ảnh bìa").setInputFiles(await picture(page, 900, 1600));
  const slider = page.getByLabel("Vị trí ảnh trong khung");
  await expect(slider).toHaveValue("30");
  await slider.focus();
  await page.keyboard.press("Home");
  for (const name of templateNames) {
    await pickTemplate(page, name);
    await expect(onInvitation(page), name).toHaveCSS("object-position", "0% 0%");
    // Ảnh cưới phải to ở mọi mẫu: tràn hết bề ngang và cao từ 60% bìa. Trên điện thoại bản xem trước nằm ở tab khác nên không có kích thước để đo.
    if (!(await onInvitation(page).isVisible())) continue;
    const [width, height] = await onInvitation(page).evaluate((img: HTMLElement) => [img.offsetWidth / img.parentElement!.offsetWidth, img.offsetHeight / img.parentElement!.offsetHeight]);
    expect(width, name).toBeGreaterThan(0.99);
    expect(height, name).toBeGreaterThan(0.6);
  }
  await saved(page);
  await page.reload();
  await saved(page);
  await expect(onInvitation(page)).toHaveCount(1);
  await form(page).locator("summary").click();
  await page.getByRole("button", { name: "Bỏ ảnh" }).click();
  await expect(onInvitation(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  await expect(onInvitation(page)).toHaveCount(1);
});

test("đổi ảnh ngay trên thiệp; ảnh hỏng thì báo và giữ ảnh cũ; nút không có khi xem như khách", async ({ page }) => {
  await showInvitation(page);
  const preview = page.getByRole("region", { name: "Xem trước" });
  const chooser = page.waitForEvent("filechooser");
  await preview.getByRole("button", { name: "Ảnh bìa" }).click();
  await (await chooser).setFiles(await picture(page, 1600, 900));
  await expect(onInvitation(page)).toBeVisible();
  await preview.getByLabel("Chọn ảnh bìa").setInputFiles({ name: "hong.png", mimeType: "image/png", buffer: Buffer.from("không phải ảnh") });
  await expect(preview.getByRole("alert")).toContainText("Không đọc được hong.png");
  await expect(onInvitation(page)).toBeVisible();
  await saved(page);
  await page.goto("/tao-thiep/xem");
  await expect(page.locator("img[alt^='Ảnh cưới của']")).toBeVisible();
  await expect(page.getByRole("button", { name: "Ảnh bìa" })).toHaveCount(0);
});
