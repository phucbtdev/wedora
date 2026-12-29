import { expect, test, type Page } from "@playwright/test";

// Vào thẳng thiệp, không qua màn mở; màn đó có test riêng trong opening.spec.ts.
test.use({ contextOptions: { reducedMotion: "reduce" } });

const showInvitation = async (page: Page) => {
  const tab = page.getByRole("button", { name: "Xem", exact: true });
  if (await tab.isVisible()) await tab.click();
};
const saved = (page: Page) => expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
const invitation = (page: Page) => page.getByRole("article", { name: /^Thiệp cưới/ });
const slot = (page: Page, label: string) => invitation(page).getByRole("textbox", { name: `${label} (trên thiệp)` });
const clear = async (page: Page) => { await page.keyboard.press("ControlOrMeta+a"); await page.keyboard.press("Backspace"); };

test.beforeEach(async ({ page }) => {
  await page.goto("/tao-thiep");
  await saved(page);
  await showInvitation(page);
});

test("sửa tên trên bìa: form và chân thiệp đổi theo, tải lại vẫn còn", async ({ page }) => {
  await slot(page, "Tên chú rể").click();
  await clear(page);
  await expect(slot(page, "Tên chú rể")).toHaveText("");
  await page.keyboard.type("Hữu Phước");
  await page.keyboard.press("Enter");
  await expect(slot(page, "Tên chú rể")).not.toBeFocused();
  await expect(invitation(page).locator("footer")).toContainText("Hữu Phước & Ngọc Tiền");
  await expect(page.getByLabel("Tên chú rể trên bìa")).toHaveValue("Hữu Phước");
  await saved(page);
  await page.reload();
  await saved(page);
  await showInvitation(page);
  await expect(slot(page, "Tên chú rể")).toHaveText("Hữu Phước");
});

test("bộ gõ tiếng Việt: chữ đang ghép dấu ở giữa ô không bị thay, con trỏ không nhảy", async ({ page, context }) => {
  const field = slot(page, "Tên cô dâu");
  await field.click();
  await clear(page);
  await page.keyboard.type("Ngan");
  await page.keyboard.press("Home");
  const ime = await context.newCDPSession(page);
  for (const text of ["T", "Th", "Thu", "Thuy", "Thuỷ"]) await ime.send("Input.imeSetComposition", { text, selectionStart: text.length, selectionEnd: text.length });
  await expect(field).toHaveText("ThuỷNgan");
  await ime.send("Input.insertText", { text: "Thuỷ" });
  await page.keyboard.type(" ");
  await expect(field).toHaveText("Thuỷ Ngan");
  await expect(page.getByLabel("Tên cô dâu trên bìa")).toHaveValue("Thuỷ Ngan");
});

test("lời mời xuống dòng được, dán chỉ lấy chữ, quá dài thì dừng", async ({ page }) => {
  const field = slot(page, "Lời mời");
  await field.click();
  await clear(page);
  await page.keyboard.type("Dòng một");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Dòng hai");
  await expect(page.locator("#phan-invitation textarea")).toHaveValue("Dòng một\nDòng hai");

  const paste = (text: string) => page.evaluate((t) => {
    const data = new DataTransfer();
    data.setData("text/plain", t);
    data.setData("text/html", `<b>${t}</b>`);
    document.activeElement!.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  }, text);
  const mother = slot(page, "Mẹ cô dâu");
  await mother.click();
  await clear(page);
  await paste("Bà Đặng\nThị Thuỷ");
  await expect(mother).toHaveText("Bà Đặng Thị Thuỷ");
  expect(await mother.locator("*").count()).toBe(0);
  await paste("x".repeat(300));
  await page.keyboard.type("y");
  expect((await mother.textContent())!.length).toBe(120);
});

test("xoá trống thì còn chỗ để điền lại, nhưng khách không thấy", async ({ page }) => {
  const father = slot(page, "Cha chú rể");
  await father.click();
  await clear(page);
  await page.keyboard.press("Escape");
  await expect(father).toBeVisible();
  expect(await father.evaluate((el) => getComputedStyle(el, "::before").content)).toBe('"Thêm cha"');
  await saved(page);
  await page.goto("/tao-thiep/xem");
  await expect(invitation(page)).toContainText("Bà Lê Thị Hoa");
  await expect(invitation(page)).not.toContainText("Ông Trần Văn Bình");
  await expect(invitation(page).locator("[contenteditable]")).toHaveCount(0);
});

test("trang xem thử của khách không có chỗ sửa", async ({ page }) => {
  await page.goto("/mau-thiep/song-hy");
  await expect(invitation(page)).toContainText("Lễ vu quy");
  await expect(invitation(page).locator("[contenteditable], [role=textbox]")).toHaveCount(0);
});
