import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { createUser, hasLocalSupabase, needSupabase, secret, signIn, url } from "./supabase";

// Đổi giá và tài khoản nhận tiền là đổi cả website, nên file này chạy sau mọi test khác (xem playwright.config.ts).
test.skip(!hasLocalSupabase, needSupabase);

const dialog = (page: Page) => page.getByRole("dialog");

test("đổi giá, ngừng bán và nhập tài khoản nhận tiền: khách thấy ngay, đơn cũ giữ giá, người thường không lưu được", async ({ page, context, browser, baseURL }) => {
  test.setTimeout(90_000);
  const db = createClient(url, secret);
  const customer = await browser.newContext({ baseURL, viewport: { width: 360, height: 740 }, permissions: ["clipboard-read", "clipboard-write"] });
  const user = await createUser();
  await signIn(customer, user);
  const buyer = await customer.newPage();
  await buyer.goto("/nang-cap");
  await buyer.getByRole("button", { name: "Đăng ký và xem cách chuyển tiền" }).click();
  await expect(buyer.getByRole("heading", { name: /^Chuyển 179\.000đ/ })).toBeVisible();
  await expect(buyer.getByRole("img", { name: /Mã QR/ })).toHaveCount(0);
  await expect(buyer.getByRole("link", { name: "Nhắn Zalo cho Wedora" })).toBeVisible();

  await signIn(context, await createUser({}, true));
  const saves: { headers: Record<string, string>; body: string }[] = [];
  page.on("request", (r) => { if (r.method() === "POST" && r.postData()?.includes("970436")) saves.push({ headers: r.headers(), body: r.postData()! }); });
  const settings = async () => {
    await page.goto("/quan-tri/goi");
    await page.getByRole("button", { name: "Giá gói và tài khoản nhận tiền" }).click();
    await expect(dialog(page).getByLabel("Giá gói Trọn vẹn")).toBeVisible();
  };
  const save = async () => {
    await dialog(page).getByRole("button", { name: "Lưu giá và tài khoản" }).click();
    await expect(dialog(page).getByRole("status").filter({ hasText: "Đã lưu" })).toBeVisible();
  };
  try {
    await settings();
    await dialog(page).getByLabel("Giá gói Trọn vẹn").fill("999000");
    await dialog(page).getByRole("button", { name: "Lưu giá và tài khoản" }).click();
    await expect(dialog(page).getByRole("alert")).toContainText("phải cao hơn");
    await dialog(page).getByLabel("Giá gói Trọn vẹn").fill("189.000");
    await dialog(page).getByRole("checkbox", { name: "Nhận đăng ký gói Làm hộ" }).click();
    await dialog(page).getByLabel("Ngân hàng").selectOption("970436");
    await dialog(page).getByLabel("Số tài khoản").fill("0000 111 222");
    await dialog(page).getByLabel("Tên chủ tài khoản").fill("Tài Khoản Thử");
    await save();
    await expect(dialog(page).getByLabel("Tên chủ tài khoản")).toHaveValue("TAI KHOAN THU");
    await expect(dialog(page).getByRole("img", { name: "Mã QR thử vào tài khoản nhận tiền" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

    // Trang chủ đổi giá, bỏ gói đang ngừng.
    await buyer.goto("/");
    await expect(buyer.locator("#bang-gia")).toContainText("189.000đ");
    await expect(buyer.locator("#bang-gia").getByRole("heading", { level: 3 })).toHaveText(["Miễn phí", "Trọn vẹn"]);

    // Đơn đã tạo giữ giá cũ, giờ có mã QR và chép được từng dòng.
    await buyer.goto("/nang-cap");
    await expect(buyer.getByRole("img", { name: "Mã QR chuyển 179.000đ cho TAI KHOAN THU" })).toBeVisible();
    await buyer.getByRole("button", { name: "Sao chép số tiền" }).click();
    expect(await buyer.evaluate(() => navigator.clipboard.readText())).toBe("179000");
    await expect(buyer.getByText("0000111222")).toBeVisible();
    expect(await buyer.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await buyer.getByRole("button", { name: "Tôi đã chuyển khoản" }).click();
    await expect(buyer.getByText("Wedora đang kiểm tra khoản chuyển")).toBeVisible();

    // Quản trị được nhắc ở tổng quan, và đơn nằm ở mục chờ kiểm tra.
    await page.goto("/quan-tri");
    await page.getByRole("link", { name: /đơn chờ kiểm tra tiền/ }).click();
    await expect(page.getByText(user.email).filter({ visible: true })).toBeVisible();

    // Người thường gửi thẳng yêu cầu lưu tài khoản nhận tiền thì bị từ chối.
    const forged = saves.at(-1)!;
    const answer = await customer.request.post("/quan-tri/goi", { data: forged.body.replace("0000 111 222", "999999999"), headers: { "next-action": forged.headers["next-action"]!, "content-type": forged.headers["content-type"]!, origin: baseURL! } });
    expect(await answer.text()).toContain("Phiên quản trị đã hết");
    expect((await db.from("payment_account").select("account").single()).data!.account).toBe("0000111222");
  } finally {
    // Trả về như cũ qua giao diện, để bản nhớ của trang chủ cũng được làm mới.
    await settings();
    await dialog(page).getByLabel("Giá gói Trọn vẹn").fill("179000");
    const assisted = dialog(page).getByRole("checkbox", { name: "Nhận đăng ký gói Làm hộ" });
    if (!(await assisted.isChecked())) await assisted.click();
    await dialog(page).getByLabel("Ngân hàng").selectOption("");
    await dialog(page).getByLabel("Số tài khoản").fill("");
    await dialog(page).getByLabel("Tên chủ tài khoản").fill("");
    await save();
  }
});
