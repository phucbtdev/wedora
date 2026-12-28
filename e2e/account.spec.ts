import { expect, test, type Page } from "@playwright/test";
import { createUser, hasLocalSupabase, needSupabase, signIn } from "./supabase";

test.skip(!hasLocalSupabase, needSupabase);

const photo = "https://lh3.googleusercontent.com/a/anh-thu=s96-c";
const menu = (page: Page) => page.getByRole("button", { name: "Tài khoản" });
const loginLink = (page: Page) => page.getByRole("banner").getByRole("link", { name: "Đăng nhập" });
const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

test("đăng nhập rồi thì header hiện ảnh đại diện và menu, đăng xuất thì trở lại", async ({ page, context }) => {
  await page.route(photo, (r) => r.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="teal"/></svg>' }));
  await page.goto("/");
  await expect(loginLink(page)).toBeVisible();
  await expect(menu(page)).toHaveCount(0);

  const user = await createUser({ full_name: "Nguyễn Thuỷ", avatar_url: photo });
  await signIn(context, user);
  await page.reload();
  await expect(menu(page).locator("img")).toHaveAttribute("src", photo);
  await expect(loginLink(page)).toHaveCount(0);

  await menu(page).click();
  await expect(page.getByText("Nguyễn Thuỷ", { exact: true })).toBeVisible();
  await expect(page.getByText(user.email)).toBeVisible();
  // Chưa xuất bản nên chưa có thiệp và câu trả lời để xem.
  await expect(page.getByRole("banner").getByRole("link", { name: "Khách trả lời" })).toHaveCount(0);
  await noSideScroll(page);
  await page.keyboard.press("Escape");
  await expect(page.getByText(user.email)).toHaveCount(0);
  await expect(menu(page)).toBeFocused();

  await menu(page).click();
  await page.getByRole("banner").getByRole("link", { name: "Sửa thiệp" }).click();
  await expect(page).toHaveURL(/\/tao-thiep$/);
  await expect(menu(page)).toBeVisible();
  await noSideScroll(page);
  await menu(page).click();
  await page.getByRole("button", { name: "Đăng xuất" }).click();
  await expect(page).toHaveURL(/localhost:3100\/$/);
  await expect(loginLink(page)).toBeVisible();
  await page.reload();
  await expect(loginLink(page)).toBeVisible();
});

test("ảnh đại diện không tải được thì hiện chữ cái đầu", async ({ page, context }) => {
  await page.route(photo, (r) => r.abort());
  await signIn(context, await createUser({ full_name: "đặng Hữu Phước", avatar_url: photo }));
  await page.goto("/");
  await expect(menu(page)).toHaveText("Đ");
});
