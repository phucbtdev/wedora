import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { createUser, hasLocalSupabase, needSupabase, publishWedding, secret, signIn, url } from "./supabase";

// Đổi gói và tài khoản nhận tiền là đổi cả website, nên file này chạy sau mọi test khác (xem playwright.config.ts).
test.describe.configure({ mode: "serial" });
test.skip(!hasLocalSupabase, needSupabase);

const dialog = (page: Page) => page.getByRole("dialog");
const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
type Values = Record<string, string>;

async function editPlan(page: Page, card: string, values: Values, open?: boolean) {
  await page.goto("/quan-tri/goi/cac-goi");
  await page.getByRole("button", { name: `Sửa gói ${card}` }).click();
  for (const [label, value] of Object.entries(values)) await dialog(page).getByLabel(label, { exact: label !== "Câu giới thiệu" }).fill(value);
  if (open !== undefined) await dialog(page).getByRole("checkbox", { name: "Đang nhận đăng ký" }).setChecked(open);
  await dialog(page).getByRole("button", { name: "Lưu gói" }).click();
}
const saved = (page: Page) => expect(page.getByRole("status").filter({ hasText: "Website đã đổi theo" })).toBeVisible();

test("sửa tên, giá, giới hạn, quyền lợi: trang chủ và trang đăng ký đổi theo, đơn cũ giữ giá", async ({ page, context, browser, baseURL }) => {
  test.setTimeout(90_000);
  const db = createClient(url, secret);
  const { owner } = await publishWedding();
  const customer = await browser.newContext({ baseURL, viewport: { width: 360, height: 740 } });
  await signIn(customer, owner);
  const buyer = await customer.newPage();
  await buyer.goto("/nang-cap");
  await buyer.getByRole("button", { name: "Đăng ký và xem cách chuyển tiền" }).click();
  await expect(buyer.getByRole("heading", { name: /^Chuyển 179\.000đ/ })).toBeVisible();

  await signIn(context, await createUser({}, true));
  const saves: { headers: Record<string, string>; body: string }[] = [];
  page.on("request", (r) => { if (r.method() === "POST" && r.postData()?.includes("Vẹn toàn")) saves.push({ headers: r.headers(), body: r.postData()! }); });
  await page.goto("/quan-tri");
  await page.getByRole("navigation", { name: "Menu quản trị" }).getByRole("link", { name: "Gói" }).click();
  await page.getByRole("navigation", { name: "Gói", exact: true }).getByRole("link", { name: "Các gói" }).click();
  await expect(page.getByRole("list", { name: "Các gói" }).getByRole("listitem", { name: "Trọn vẹn" })).toContainText("179.000đ");
  await noSideScroll(page);
  try {
    await editPlan(page, "Trọn vẹn", { "Giá": "999000" });
    await expect(dialog(page).getByRole("alert")).toContainText("phải cao hơn");
    await dialog(page).getByLabel("Giá", { exact: true }).fill("189.000");
    await dialog(page).getByLabel("Số ảnh").fill("5");
    await dialog(page).getByRole("button", { name: "Lưu gói" }).click();
    await expect(dialog(page).getByRole("alert")).toContainText("không được thấp hơn");
    await editPlan(page, "Trọn vẹn", { "Tên gói": "Vẹn toàn", "Giá": "189.000", "Câu giới thiệu": "Được chọn nhiều", "Số thiệp": "3", "Số ảnh": "30", "Quyền lợi ghi thêm": "Tặng thiệp cảm ơn\n\n" });
    await saved(page);
    await editPlan(page, "Miễn phí", { "Số khách": "2" });
    await saved(page);
    await editPlan(page, "Làm hộ", {}, false);
    await saved(page);
    await noSideScroll(page);

    await buyer.goto("/");
    const pricing = buyer.locator("#bang-gia");
    await expect(pricing.getByRole("heading", { level: 3 })).toHaveText(["Miễn phí", "Vẹn toàn"]);
    for (const text of ["189.000đ", "Được chọn nhiều", "Tạo 3 thiệp", "30 ảnh cưới", "Tặng thiệp cảm ơn", "2 khách có link riêng"]) await expect(pricing).toContainText(text);
    await buyer.goto("/khach-moi");
    await expect(buyer.getByText("Còn thêm được 2 khách.")).toBeVisible();
    await buyer.goto("/nang-cap");
    await expect(buyer.getByRole("heading", { name: "Chuyển 179.000đ cho gói Vẹn toàn" })).toBeVisible();

    // Người thường gửi thẳng yêu cầu sửa gói thì bị từ chối.
    const forged = saves.at(-1)!;
    const answer = await customer.request.post("/quan-tri/goi/cac-goi", { data: forged.body.replace("Vẹn toàn", "Bị sửa"), headers: { "next-action": forged.headers["next-action"]!, "content-type": forged.headers["content-type"]!, origin: baseURL! } });
    expect(await answer.text()).toContain("Phiên quản trị đã hết");
    expect((await db.from("plan_settings").select("name").eq("plan_id", "full").single()).data!.name).toBe("Vẹn toàn");
  } finally {
    // Trả về như cũ qua giao diện, để bản nhớ của trang chủ cũng được làm mới.
    await editPlan(page, "Làm hộ", {}, true);
    await saved(page);
    await editPlan(page, "Miễn phí", { "Số khách": "50" });
    await saved(page);
    await page.goto("/quan-tri/goi/cac-goi");
    await expect(page.getByRole("button", { name: /^Sửa gói/ })).toHaveCount(3);
    const name = (await page.getByRole("button", { name: /^Sửa gói/ }).nth(1).getAttribute("aria-label"))!.replace("Sửa gói ", "");
    await editPlan(page, name, { "Tên gói": "Trọn vẹn", "Giá": "179000", "Câu giới thiệu": "", "Số thiệp": "2", "Số ảnh": "50", "Quyền lợi ghi thêm": "" });
    await saved(page);
    await buyer.goto("/");
  }
});

test("nhập tài khoản nhận tiền: khách có mã QR, quản trị được nhắc đơn chờ", async ({ page, context, browser, baseURL }) => {
  test.setTimeout(60_000);
  const customer = await browser.newContext({ baseURL, viewport: { width: 360, height: 740 }, permissions: ["clipboard-read", "clipboard-write"] });
  const user = await createUser();
  await signIn(customer, user);
  const buyer = await customer.newPage();
  await buyer.goto("/nang-cap");
  await buyer.getByRole("button", { name: "Đăng ký và xem cách chuyển tiền" }).click();
  await expect(buyer.getByRole("link", { name: "Nhắn Zalo cho Wedora" })).toBeVisible();
  await expect(buyer.getByRole("img", { name: /Mã QR/ })).toHaveCount(0);

  await signIn(context, await createUser({}, true));
  await page.goto("/quan-tri");
  await page.getByRole("link", { name: /Nhập tài khoản nhận tiền/ }).click();
  const save = async () => {
    await page.getByRole("button", { name: "Lưu tài khoản" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Đã lưu" })).toBeVisible();
  };
  try {
    await page.getByLabel("Số tài khoản").fill("0000 111 222");
    await page.getByRole("button", { name: "Lưu tài khoản" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "chọn ngân hàng" })).toBeVisible();
    await page.getByLabel("Ngân hàng", { exact: true }).selectOption("970436");
    await page.getByLabel("Tên chủ tài khoản").fill("Tài Khoản Thử");
    await save();
    await expect(page.getByLabel("Tên chủ tài khoản")).toHaveValue("TAI KHOAN THU");
    await expect(page.getByRole("img", { name: "Mã QR thử vào tài khoản nhận tiền" })).toBeVisible();
    await noSideScroll(page);

    await buyer.reload();
    await expect(buyer.getByRole("img", { name: "Mã QR chuyển 179.000đ cho TAI KHOAN THU" })).toBeVisible();

    // Máy thường tải ảnh về; iPhone mở bảng chia sẻ với tệp ảnh để lưu vào ứng dụng Ảnh, vì link tải sẽ rơi vào Tệp.
    await expect(buyer.getByRole("link", { name: "Lưu ảnh QR" })).toHaveAttribute("download", /^WEDORA.+\.png$/);
    for (const [error, canShare] of [["", true], ["AbortError", true], ["NotAllowedError", true], ["", false]] as const) {
      const phone = await browser.newContext({ baseURL, storageState: await customer.storageState(), viewport: { width: 360, height: 740 }, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" });
      await phone.addInitScript(([name, allowed]) => {
        const w = window as unknown as { shared: unknown[] };
        w.shared = [];
        navigator.canShare = () => Boolean(allowed);
        navigator.share = async (data) => {
          const file = data!.files![0]!;
          w.shared.push([Object.keys(data!), file.name, file.type, [...new Uint8Array(await file.arrayBuffer()).slice(1, 4)]]);
          if (name) throw new DOMException("", String(name));
        };
      }, [error, canShare]);
      const iphone = await phone.newPage();
      await iphone.goto("/nang-cap");
      await expect(iphone.getByText("rồi chọn Lưu hình ảnh")).toBeVisible();
      await iphone.getByRole("button", { name: "Lưu ảnh QR" }).click();
      await expect(iphone.getByRole("alert").filter({ hasText: "Lưu vào Ảnh" })).toHaveCount(error === "NotAllowedError" || !canShare ? 1 : 0);
      await expect.poll(() => iphone.evaluate(() => (window as unknown as { shared: unknown[] }).shared)).toEqual(canShare ? [[["files"], expect.stringMatching(/^WEDORA.+\.png$/), "image/png", [80, 78, 71]]] : []);
      expect(await iphone.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await phone.close();
    }
    await buyer.getByRole("button", { name: "Sao chép số tiền" }).click();
    expect(await buyer.evaluate(() => navigator.clipboard.readText())).toBe("179000");
    await expect(buyer.getByText("0000111222")).toBeVisible();
    await noSideScroll(buyer);
    await buyer.getByRole("button", { name: "Tôi đã chuyển khoản" }).click();
    await expect(buyer.getByText("Wedora đang kiểm tra khoản chuyển")).toBeVisible();

    await page.goto("/quan-tri");
    await expect(page.getByRole("link", { name: /Nhập tài khoản nhận tiền/ })).toHaveCount(0);
    await page.getByRole("link", { name: /đơn chờ kiểm tra tiền/ }).click();
    // Đơn cũ của các lần chạy trước có thể đẩy đơn này sang trang sau, nên tìm theo email.
    await page.getByRole("searchbox", { name: /Tìm đơn/ }).fill(user.email);
    await page.getByRole("button", { name: "Tìm", exact: true }).click();
    await expect(page.getByText(user.email).filter({ visible: true })).toBeVisible();
  } finally {
    await page.goto("/quan-tri/goi/nhan-tien");
    await page.getByLabel("Ngân hàng", { exact: true }).selectOption("");
    await page.getByLabel("Số tài khoản").fill("");
    await page.getByLabel("Tên chủ tài khoản").fill("");
    await save();
  }
});
