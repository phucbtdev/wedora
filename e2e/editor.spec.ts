import { expect, test, type Page } from "@playwright/test";
import { currentTemplate, pickTemplate, templateNames } from "./templates";

const openSection = (page: Page, name: string) => page.locator("summary", { has: page.getByRole("heading", { name, exact: true }) }).click();
const showInvitation = async (page: Page) => {
  const tab = page.getByRole("button", { name: "Xem", exact: true });
  if (await tab.isVisible()) await tab.click();
};
const showForm = async (page: Page) => {
  const tab = page.getByRole("button", { name: "Sửa", exact: true }).first();
  if (await page.getByRole("group", { name: "Chế độ" }).isVisible()) await tab.click();
};
const saved = (page: Page) => expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
const invitation = (page: Page) => page.getByRole("article", { name: /^Thiệp cưới/ });

test("mang tên từ kho mẫu, đổi mẫu và tải lại vẫn giữ nội dung", async ({ page }) => {
  await page.goto("/mau-thiep");
  await page.getByLabel("Chú rể").fill("Khương");
  await page.getByRole("link", { name: "Dùng mẫu Vườn Sớm" }).click();
  await expect(currentTemplate(page)).toHaveText("Vườn Sớm");
  await expect(page.getByLabel("Tên chú rể trên bìa")).toHaveValue("Khương");
  await page.getByLabel("Tên cô dâu trên bìa").fill("Thuỷ Nghiêng");
  await pickTemplate(page, "Rượu Vang");
  await saved(page);
  await page.reload();
  await saved(page);
  await expect(currentTemplate(page)).toHaveText("Rượu Vang");
  await showInvitation(page);
  await expect(invitation(page)).toContainText("Khương & Thuỷ Nghiêng");
});

test("nhập tên ở kho mẫu không ghi đè tên đã sửa", async ({ page }) => {
  await page.goto("/tao-thiep");
  await page.getByLabel("Tên chú rể trên bìa").fill("Tâm");
  await saved(page);
  await page.goto("/mau-thiep");
  await page.getByLabel("Chú rể").fill("Người khác");
  await page.getByRole("link", { name: "Dùng mẫu Song Hỷ" }).click();
  await saved(page);
  await expect(page.getByLabel("Tên chú rể trên bìa")).toHaveValue("Tâm");
});

test("thêm lễ, xoá lễ và hoàn tác", async ({ page }) => {
  await page.goto("/tao-thiep");
  await saved(page);
  await openSection(page, "Lễ và tiệc");
  await page.getByRole("button", { name: "Thêm lễ" }).click();
  const added = page.locator("#phan-events li").last();
  await added.getByLabel("Tên lễ").fill("Tiệc báo hỷ");
  await added.getByLabel("Giờ").fill("11:30");
  await added.getByLabel("Địa chỉ").fill("Huế");
  await added.getByRole("button", { name: "Xoá lễ này" }).click();
  await expect(page.locator("#phan-events li")).toHaveCount(3);
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  await expect(page.locator("#phan-events li")).toHaveCount(4);
  await saved(page);
  await showInvitation(page);
  await expect(invitation(page).getByRole("heading").filter({ hasText: "Tiệc báo hỷ" })).toBeVisible();
});

test("ảnh được nén, lưu lại và báo khi không đọc được", async ({ page }) => {
  await page.goto("/tao-thiep");
  await saved(page);
  const png = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 3000; c.height = 2000;
    c.getContext("2d")!.fillRect(0, 0, 3000, 2000);
    return c.toDataURL("image/png").split(",")[1]!;
  });
  await openSection(page, "Ảnh cưới");
  await page.getByLabel("Chọn ảnh cưới").setInputFiles([
    { name: "anh.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") },
    { name: "hong.png", mimeType: "image/png", buffer: Buffer.from("không phải ảnh") },
  ]);
  await expect(page.locator("#phan-photos").getByRole("alert")).toContainText("Không đọc được hong.png");
  await saved(page);
  await page.reload();
  await saved(page);
  await showInvitation(page);
  await expect(invitation(page).getByRole("img", { name: "Ảnh cưới 1" })).toHaveAttribute("width", "1600");
});

test("ẩn phần gia đình, số tài khoản chỉ hiện khi bấm", async ({ page }) => {
  await page.goto("/tao-thiep");
  await saved(page);
  await openSection(page, "Gia đình hai bên");
  await page.locator("#phan-families").getByLabel("Hiện phần này trên thiệp").uncheck();
  await openSection(page, "Mừng cưới");
  await page.getByRole("button", { name: "Thêm tài khoản" }).click();
  await page.getByLabel("Chủ tài khoản", { exact: true }).fill("NGUYEN VAN A");
  await page.getByLabel("Ngân hàng", { exact: true }).fill("Ngân hàng thử");
  await page.getByLabel("Số tài khoản", { exact: true }).fill("000 111 222");
  await showInvitation(page);
  await expect(invitation(page)).not.toContainText("Ông Trần Văn Bình");
  await expect(page.getByText("000 111 222")).toBeHidden();
  await page.getByText("Xem thông tin chuyển khoản").click();
  await expect(page.getByText("000 111 222")).toBeVisible();
});

test("kiểm tra thiệp đưa tới đúng phần cần sửa", async ({ page }) => {
  await page.goto("/tao-thiep");
  await saved(page);
  await showInvitation(page);
  await page.getByRole("button", { name: "Xuất bản thiệp" }).click();
  await page.getByRole("dialog").getByText("chỗ nên xem lại").click();
  await page.getByRole("listitem").filter({ hasText: "Nhà gái: vẫn còn thông tin mẫu" }).getByRole("button", { name: "Sửa" }).click();
  await expect(page.locator("#phan-families").getByLabel("Cha").first()).toBeInViewport();
});

test("không cuộn ngang khi mở hết các phần, kể cả tên dài", async ({ page }) => {
  await page.goto("/tao-thiep");
  await saved(page);
  await page.getByLabel("Tên chú rể trên bìa").fill("Nguyễn Hoàng Phước Khương");
  await page.getByLabel("Tên cô dâu trên bìa").fill("Công Tằng Tôn Nữ Thuỷ Nghiêng");
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
  const overflow = () => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth);
  expect(await overflow()).toBeLessThanOrEqual(0);
  await showInvitation(page);
  const flip = page.getByRole("group", { name: "Lật mẫu" });
  // Lật hết một vòng thì đi qua đủ các mẫu.
  for (const name of [...templateNames.slice(1), templateNames[0]!]) {
    await flip.getByRole("button", { name: "Mẫu sau" }).click();
    await expect(flip).toContainText(name);
    expect(await overflow()).toBeLessThanOrEqual(0);
    const cut = await invitation(page).evaluate((a) => {
      const box = a.getBoundingClientRect();
      return [...a.querySelectorAll("p, span, h2, h3, a")].filter((el) => {
        const r = document.createRange();
        r.selectNodeContents(el);
        const t = r.getBoundingClientRect();
        return el.textContent.trim() && t.width > 0 && (t.left < box.left - 1 || t.right > box.right + 1);
      }).map((el) => el.textContent);
    });
    expect(cut, name).toEqual([]);
  }
});

test("tấm chọn mẫu: đủ mẫu, lọc theo phong cách, đổi rồi hoàn tác được", async ({ page }) => {
  await page.goto("/tao-thiep");
  await saved(page);
  await page.getByRole("button", { name: "Đổi mẫu", exact: true }).click();
  const sheet = page.getByRole("dialog", { name: "Chọn mẫu thiệp" });
  const items = sheet.getByRole("list", { name: "Các mẫu thiệp" }).getByRole("listitem");
  await expect(items).toHaveCount(templateNames.length);
  await expect(sheet.getByRole("button", { name: /^Song Hỷ/ })).toHaveAttribute("aria-pressed", "true");
  // Mọi bìa nằm trọn trong tấm.
  expect(await items.evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().right > e.parentElement!.getBoundingClientRect().right).length)).toBe(0);
  await sheet.getByRole("button", { name: "Nhẹ nhàng" }).click();
  await expect(items).toHaveCount(3);
  await sheet.getByRole("button", { name: /^Sóng Biển/ }).click();
  await expect(sheet).toHaveCount(0);
  await expect(currentTemplate(page)).toHaveText("Sóng Biển");
  await expect(page.getByRole("button", { name: "Đổi mẫu", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  await expect(currentTemplate(page)).toHaveText("Song Hỷ");
});

test("bản xem trước tới đúng phần vừa mở, quay lại form thì về chỗ đang sửa", async ({ page }) => {
  await page.goto("/tao-thiep");
  await saved(page);
  await openSection(page, "Lễ và tiệc");
  const before = await page.evaluate(() => window.scrollY);
  await showInvitation(page);
  await expect(invitation(page).getByRole("heading", { name: "Lễ và tiệc" })).toBeInViewport();
  await showForm(page);
  await expect(page.getByRole("button", { name: "Thêm lễ" })).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test("thẻ tiến độ dẫn tới phần kế tiếp và giảm dần khi sửa xong", async ({ page }) => {
  await page.goto("/tao-thiep");
  await saved(page);
  const card = page.getByRole("region", { name: "Tiến độ" });
  await expect(card).toContainText("Cần xem 6 phần");
  await page.getByLabel("Tên chú rể trên bìa").fill("Tâm");
  await page.getByLabel("Họ tên đầy đủ của chú rể").fill("Lê Tâm");
  await page.getByLabel("Tên cô dâu trên bìa").fill("Hạnh");
  await page.getByLabel("Họ tên đầy đủ của cô dâu").fill("Đỗ Hạnh");
  await page.getByLabel("Ngày cưới", { exact: true }).fill("2028-03-05");
  await expect(card).toContainText("Cần xem 5 phần");
  await card.getByRole("button", { name: "Sửa lễ và tiệc" }).click();
  await expect(page.getByRole("button", { name: "Thêm lễ" })).toBeVisible();
  const heading = page.locator("#phan-events").getByRole("heading", { name: "Lễ và tiệc" });
  await expect(heading).toBeInViewport();
  // Tiêu đề phần vừa tới không bị đầu trang cố định che mất.
  const header = (await page.getByRole("banner").boundingBox())!;
  await expect.poll(async () => (await heading.boundingBox())!.y).toBeGreaterThanOrEqual(header.y + header.height);
});
