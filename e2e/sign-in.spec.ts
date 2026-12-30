import { expect, test, type Page } from "@playwright/test";
import { hasLocalSupabase, needSupabase } from "./supabase";

test.skip(!hasLocalSupabase, needSupabase);

/** Bấm đăng nhập rồi dừng trước Google. Trả về nơi máy chủ sẽ đưa về. */
async function startSignIn(page: Page) {
  await page.route(/\/auth\/v1\/authorize/, (route) => route.fulfill({ body: "Google" }));
  await page.getByRole("button", { name: "Tiếp tục với Google" }).click();
  await page.waitForURL(/\/auth\/v1\/authorize/);
  // Google phải luôn cho chọn tài khoản.
  expect(new URL(page.url()).searchParams.get("prompt")).toBe("select_account");
  const cookie = (await page.context().cookies("http://localhost:3100")).find((c) => c.name === "wedora-ve-lai");
  expect(cookie?.httpOnly).toBe(true);
  return decodeURIComponent(cookie!.value);
}

test("đăng nhập từ trang nào thì nhớ trang đó; link lạ bị bỏ qua", async ({ page }) => {
  await page.goto("/dang-nhap");
  expect(await startSignIn(page)).toBe("/dang-nhap");
  for (const from of ["/khach-moi", "/quan-ly-thiep", "/quan-tri/nhac"]) {
    await page.goto(from);
    await page.getByRole("main").getByRole("link", { name: "Đăng nhập", exact: true }).click();
    await expect(page).toHaveURL(`http://localhost:3100/dang-nhap?tiep=${encodeURIComponent(from)}`);
    expect(await startSignIn(page)).toBe(from);
  }
  // Lỗi giữa chừng thì thử lại vẫn về đúng chỗ.
  await page.goto("/auth/callback?error=access_denied");
  await expect(page).toHaveURL(/\/dang-nhap\?loi=1&tiep=%2Fquan-tri%2Fnhac$/);
  expect(await startSignIn(page)).toBe("/quan-tri/nhac");
  await page.goto("/dang-nhap?tiep=https://example.com");
  expect(await startSignIn(page)).toBe("/dang-nhap");
});
