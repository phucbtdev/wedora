import { expect, test, type Page } from "@playwright/test";
import { createUser, hasLocalSupabase, needSupabase, newSlug, signIn } from "./supabase";

// Vào thẳng thiệp, không qua màn mở; màn đó có test riêng trong opening.spec.ts.
test.use({ contextOptions: { reducedMotion: "reduce" } });

const invitation = (page: Page) => page.getByRole("article", { name: /^Thiệp cưới/ });
const saved = (page: Page) => expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
const switchTab = async (page: Page, name: "Sửa" | "Xem") => {
  const tab = page.getByRole("button", { name, exact: true });
  if (await tab.isVisible()) await tab.click();
};
/** Chữ nằm ngoài khung thiệp, tính cả phần bị cắt mà trang không cuộn tới được. */
const cutOff = (page: Page) => invitation(page).evaluate((el) => {
  const box = el.getBoundingClientRect();
  return [...el.querySelectorAll("ol p, ol h3")].filter((x) => {
    const r = document.createRange();
    r.selectNodeContents(x);
    const b = r.getBoundingClientRect();
    return b.left < box.left - 1 || b.right > box.right + 1;
  }).map((x) => x.textContent);
});

async function fillTimeline(page: Page) {
  await page.goto("/tao-thiep");
  await saved(page);
  await page.locator("#phan-schedule > summary").click();
  await page.getByRole("button", { name: "Xoá lịch trình mẫu" }).click();
  const party = page.locator("#phan-schedule li", { has: page.getByRole("heading", { name: "Tiệc cưới" }) });
  await party.getByRole("button", { name: "Dùng gợi ý" }).click();
  await expect(party.getByLabel("Giờ")).toHaveCount(3);
  await party.getByRole("button", { name: "Thêm mốc giờ" }).click();
  await party.getByLabel("Giờ").last().fill("17:30");
  await party.getByLabel("Việc diễn ra").last().fill("Chụp ảnh lưu niệm");
  await page.locator("#phan-story > summary").click();
  const story = page.locator("#phan-story");
  await story.getByRole("button", { name: "Xoá chuyện mẫu" }).click();
  await expect(story.getByRole("listitem")).toHaveCount(0);
  for (const [when, title] of [["Mùa xuân 2022", "Bắt đầu hẹn hò"], ["Tháng 9, 2021", "Lần đầu gặp nhau tại Nguyễn Thuỷ Nghiêng Coffee"]] as const) {
    await story.getByRole("button", { name: "Thêm mốc thời gian" }).click();
    await story.getByLabel("Thời gian").last().fill(when);
    await story.getByLabel("Tiêu đề").last().fill(title);
  }
  await story.getByRole("button", { name: "Đưa mốc 2 lên trước" }).click();
}
const times = (page: Page) => invitation(page).getByLabel(/^Đổi giờ (Chụp|Đón|Làm|Khai|Văn)/).evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value));

test("lịch trình và chuyện tình yêu: thêm, xếp thứ tự, sửa trên thiệp, đổi mẫu và tải lại vẫn giữ", async ({ page }) => {
  await fillTimeline(page);
  await switchTab(page, "Xem");
  expect(await times(page)).toEqual(["17:30", "18:00", "18:30", "19:00"]);
  await expect(invitation(page).locator("h3", { hasText: /Lần đầu|hẹn hò/ })).toHaveText([/Lần đầu/, /hẹn hò/]);

  // Đang chọn giờ thì mốc đứng yên, rời ra mới xếp lại.
  const photo = page.getByLabel("Đổi giờ Chụp ảnh lưu niệm");
  await photo.fill("20:00");
  await expect(photo).toBeFocused();
  expect((await times(page))[0]).toBe("20:00");
  await photo.blur();
  await expect.poll(() => times(page)).toEqual(["18:00", "18:30", "19:00", "20:00"]);

  for (const name of ["Rượu Vang", "Vườn Sớm", "Song Hỷ"]) {
    await switchTab(page, "Sửa");
    await page.locator("label", { hasText: name }).click();
    await switchTab(page, "Xem");
    await expect(invitation(page).getByText("Khai tiệc")).toBeVisible();
    await expect(invitation(page).getByText("Tháng 9, 2021")).toBeVisible();
    expect(await cutOff(page), name).toEqual([]);
  }
  await saved(page);
  await page.reload();
  await saved(page);
  await switchTab(page, "Xem");
  expect(await times(page)).toEqual(["18:00", "18:30", "19:00", "20:00"]);

  await switchTab(page, "Sửa");
  await page.locator("#phan-schedule > summary").click();
  await page.getByRole("button", { name: "Xoá mốc Khai tiệc" }).click();
  await expect(page.getByRole("button", { name: "Xoá mốc Khai tiệc" })).toHaveCount(0);
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  await expect(page.getByRole("button", { name: "Xoá mốc Khai tiệc" })).toBeVisible();
  await page.getByRole("checkbox", { name: "Hiện phần này trên thiệp" }).first().click();
  await switchTab(page, "Xem");
  await expect(invitation(page).getByRole("heading", { name: "Lịch trình" })).toHaveCount(0);
});

test("khách thấy lịch trình đúng thứ tự, mốc bỏ trống thì không hiện", async ({ page, context, browser }) => {
  test.skip(!hasLocalSupabase, needSupabase);
  await signIn(context, await createUser());
  await fillTimeline(page);
  await page.locator("#phan-schedule li", { has: page.getByRole("heading", { name: "Lễ vu quy" }) }).getByRole("button", { name: "Thêm mốc giờ" }).click();
  await page.locator("header").getByRole("button", { name: "Xuất bản thiệp" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("chỗ nên xem lại").click();
  await expect(dialog.getByText("có mốc giờ chưa ghi việc gì")).toBeVisible();
  const slug = newSlug();
  await dialog.getByLabel("Đường link thiệp").fill(slug);
  await dialog.getByRole("button", { name: "Xuất bản thiệp" }).click();
  await expect(dialog.getByText("Thiệp đã lên mạng")).toBeVisible({ timeout: 15_000 });

  const guest = await (await browser.newContext()).newPage();
  await guest.goto(`/${slug}`);
  const schedule = guest.locator("section", { has: guest.getByRole("heading", { name: "Lịch trình" }) });
  await expect(schedule.getByRole("listitem")).toHaveText([/17:30.*Chụp ảnh/, /18:00.*Đón khách/, /18:30.*Làm lễ/, /19:00.*Khai tiệc/]);
  await expect(schedule.getByRole("heading", { name: "Lễ vu quy" })).toHaveCount(0);
  await expect(guest.getByRole("heading", { name: "Bắt đầu hẹn hò" })).toBeVisible();
});

test("trang xem thử của mỗi mẫu có lịch trình và chuyện tình yêu, bấm Dùng mẫu thì bản nháp cũng có", async ({ page }) => {
  for (const id of ["song-hy", "ruou-vang", "vuon-som"]) {
    await page.goto(`/mau-thiep/${id}`);
    await expect(page.getByRole("heading", { name: "Lịch trình" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Lời cầu hôn" })).toBeVisible();
    expect(await cutOff(page), id).toEqual([]);
  }
  await page.getByRole("link", { name: "Dùng mẫu" }).click();
  await saved(page);
  await switchTab(page, "Xem");
  await expect(invitation(page).locator("h3", { hasText: "Lời cầu hôn" })).toBeVisible();
  await expect(invitation(page).getByText("Rước dâu")).toBeVisible();

  // Hộp xuất bản nhắc phần còn mẫu; xoá nhanh được và hoàn tác được.
  await page.locator("header").getByRole("button", { name: "Xuất bản thiệp" }).click();
  await expect(page.getByRole("dialog").getByText("lịch trình vẫn là lịch mẫu")).toHaveCount(3);
  await page.getByRole("dialog").getByText("chỗ nên xem lại").click();
  await page.getByRole("listitem").filter({ hasText: "Chuyện tình yêu vẫn còn mốc mẫu" }).getByRole("button", { name: "Sửa" }).click();
  const story = page.locator("#phan-story");
  await story.getByLabel("Tiêu đề").first().fill("Chuyện Thật Của Mình");
  await story.getByRole("button", { name: "Xoá chuyện mẫu" }).click();
  await expect(story.getByLabel("Tiêu đề")).toHaveCount(1);
  await expect(story.getByLabel("Tiêu đề")).toHaveValue("Chuyện Thật Của Mình");
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  await expect(story.getByLabel("Tiêu đề")).toHaveCount(5);
  await story.getByRole("button", { name: "Xoá chuyện mẫu" }).click();
  await saved(page);

  // Đã có nội dung của mình thì chọn mẫu khác không chèn lại chuyện mẫu.
  await page.goto("/mau-thiep/ruou-vang");
  await page.getByRole("link", { name: "Dùng mẫu" }).click();
  await expect(page.getByRole("radio", { name: /Rượu Vang/ })).toBeChecked();
  await switchTab(page, "Xem");
  await expect(invitation(page).locator("h3", { hasText: "Chuyện Thật Của Mình" })).toBeVisible();
  await expect(invitation(page).locator("h3", { hasText: "Lời cầu hôn" })).toHaveCount(0);
});

test("tên trên bìa mỗi mẫu nằm gọn mỗi người một dòng", async ({ page }) => {
  for (const id of ["song-hy", "ruou-vang", "vuon-som"]) {
    await page.goto(`/mau-thiep/${id}`);
    await page.evaluate(() => document.fonts.ready);
    const [name, both] = await page.getByText("Trọng Phúc", { exact: true }).first().evaluate((el) => [el.getBoundingClientRect().height, el.parentElement!.getBoundingClientRect().height]);
    expect(name! * 2, id).toBeCloseTo(both!, 0);
  }
});
