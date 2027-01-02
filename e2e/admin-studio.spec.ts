import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { createUser, hasLocalSupabase, needSupabase, secret, signIn, url } from "./supabase";

test.use({ contextOptions: { reducedMotion: "reduce" } });
test.skip(!hasLocalSupabase, needSupabase);

test("quản trị đặt gói lượt và mở bán; studio mua, báo đã chuyển, quản trị cộng lượt", async ({ page, context, browser, baseURL }) => {
  test.setTimeout(90_000);
  const db = createClient(url, secret);
  const before = (await db.from("studio_packs").select("*").order("id").throwOnError()).data!;
  const user = await createUser();
  await db.from("studios").insert({ owner_id: user.id, name: "Studio Nắng", phone: "0900000000", area: "Đà Lạt", status: "approved" }).throwOnError();
  try {
    await db.from("studio_packs").update({ is_open: false }).gt("id", 0).throwOnError();
    await signIn(context, user);
    await page.goto("/studio");
    await expect(page.locator("main")).toContainText("Wedora chưa mở bán gói lượt");

    const adminContext = await browser.newContext({ baseURL, viewport: page.viewportSize(), reducedMotion: "reduce" });
    await signIn(adminContext, await createUser({}, true));
    const admin = await adminContext.newPage();
    const sheet = admin.getByRole("dialog");
    await admin.goto("/quan-tri/goi/cac-goi");
    const packs = admin.getByRole("region", { name: "Gói lượt cho studio, đại lý" });
    await packs.getByRole("button", { name: /^Đặt giá/ }).first().click();
    await sheet.getByLabel("Số lượt").fill("0");
    await sheet.getByRole("button", { name: "Lưu gói lượt" }).click();
    await expect(sheet.getByRole("alert")).toContainText("ít nhất là 1");
    await sheet.getByLabel("Số lượt").fill("5");
    await sheet.getByLabel("Giá cả gói").fill("400000");
    await expect(sheet).toContainText("80.000đ mỗi thiệp");
    await sheet.getByText("Đang bán", { exact: true }).click();
    await sheet.getByRole("button", { name: "Lưu gói lượt" }).click();
    await expect(packs).toContainText("5 lượt, 400.000đ");
    expect(await admin.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

    await page.reload();
    await page.getByRole("button", { name: "Mua 5 lượt" }).click();
    await expect(page.getByRole("heading", { name: "Chuyển 400.000đ cho gói 5 lượt" })).toBeVisible();
    const code = (await page.getByText(/^WEDORA[A-Z0-9]{6}$/).first().textContent())!;
    await admin.goto(`/quan-tri/goi?q=${code}`);
    await admin.locator("button[aria-haspopup]:visible", { hasText: code }).click();
    await expect(sheet).toContainText("5 lượt studio, 400.000đ");
    await sheet.getByRole("button", { name: "Đã nhận tiền, cộng lượt" }).click();
    await sheet.getByRole("button", { name: "Đã nhận tiền, cộng lượt" }).click();
    await expect(sheet.getByRole("button", { name: "Thu hồi lượt" })).toBeVisible();
    await page.reload();
    await expect(page.getByText("5 lượt", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("region", { name: "Đơn đã mua" })).toContainText("Đã cộng lượt");
  } finally {
    for (const { id, credits, price, is_open } of before) await db.from("studio_packs").update({ credits, price, is_open }).eq("id", id).throwOnError();
  }
});
