import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { createUser, hasLocalSupabase, needSupabase, newSlug, secret, signIn, url } from "./supabase";
import { currentTemplate, templateIds } from "./templates";

// Chạy một mình sau các test khác (xem playwright.config.ts), vì đổi danh mục mẫu là đổi cả website.
test.describe.configure({ mode: "serial" });
test.skip(!hasLocalSupabase, needSupabase);

const defaults = templateIds.map((id) => ({ id, free: id === "song-hy", visible: true }));
const card = (page: Page, name: string) => page.getByRole("list", { name: "Các mẫu thiệp" }).getByRole("listitem", { name, exact: true });
const saved = (page: Page) => expect(page.getByRole("status").filter({ hasText: "Đã lưu, website đã đổi theo" })).toBeVisible();
const dialog = (page: Page) => page.getByRole("dialog");
const shotDir = process.env.SHOT_DIR;

test("ẩn, đổi gói, đổi thứ tự thì cả website đổi theo; thiệp đã xuất bản vẫn cập nhật được", async ({ page, context, browser, baseURL }) => {
  test.setTimeout(90_000);
  await signIn(context, await createUser({}, true));
  await page.goto("/quan-tri");
  await page.getByRole("navigation", { name: "Menu quản trị" }).getByRole("link", { name: "Kho mẫu" }).click();
  await expect(card(page, "Vườn Sớm")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  if (shotDir) {
    await page.waitForTimeout(500);
    for (const [w, h] of [[360, 740], [390, 844], [1280, 800]] as const) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(300); await page.screenshot({ path: `${shotDir}/mt-${w}.png`, fullPage: w === 1280 }); }
    await page.setViewportSize({ width: 360, height: 740 });
  }
  await card(page, "Song Hỷ").getByRole("button").click();
  await expect(dialog(page).getByRole("checkbox")).toHaveCount(2);
  for (const box of await dialog(page).getByRole("checkbox").all()) await expect(box).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await card(page, "Vườn Sớm").getByRole("button").click();
  const free = dialog(page).getByRole("checkbox", { name: "Dùng miễn phí" });
  const visible = dialog(page).getByRole("checkbox", { name: "Hiện trong kho mẫu" });
  const sent = page.waitForRequest((r) => r.method() === "POST" && (r.postData() ?? "").includes('"vuon-som"'));
  await free.click();
  const save = await sent;
  const headers = { "next-action": save.headers()["next-action"]!, "content-type": save.headers()["content-type"]!, accept: "text/x-component", origin: baseURL! };
  const send = (as: Page, list: unknown) => as.request.post("/quan-tri/mau-thiep", { data: JSON.stringify([list]), headers });
  try {
    await saved(page);

    // Mẫu vừa thành miễn phí: tài khoản thường xuất bản được, trang chủ và kho mẫu ghi đúng.
    const theirs = await browser.newContext({ baseURL, viewport: { width: 1280, height: 800 } });
    await signIn(theirs, await createUser());
    const couple = await theirs.newPage();
    await couple.goto("/");
    await expect(couple.getByText("Mẫu Song Hỷ, Vườn Sớm")).toBeVisible();
    await couple.goto("/mau-thiep/vuon-som");
    await expect(couple.getByRole("banner").getByText("Miễn phí")).toBeVisible();
    await couple.getByRole("link", { name: "Dùng mẫu" }).click();
    await expect(couple.getByText("Đã lưu trên máy này")).toBeVisible();
    await couple.getByRole("button", { name: "Xuất bản thiệp" }).click();
    const slug = newSlug();
    await dialog(couple).getByLabel("Đường link thiệp").fill(slug);
    const publishing = couple.waitForRequest((r) => r.method() === "POST" && (r.postData() ?? "").includes(slug));
    await dialog(couple).getByRole("button", { name: "Xuất bản thiệp" }).click();
    const published = await publishing;
    await expect(dialog(couple).getByText(/đã lên mạng|Khách đang thấy|Đã xuất bản|Đã cập nhật/i).first()).toBeVisible({ timeout: 20_000 });

    // Chuyển lại trả phí rồi ẩn.
    await free.click();
    await saved(page);
    await visible.click();
    await saved(page);
    await expect(page.locator("li", { hasText: "Vườn Sớm" }).first()).toContainText("Đang ẩn");
    const guest = await (await browser.newContext({ baseURL, reducedMotion: "reduce" })).newPage();
    await guest.goto("/mau-thiep");
    await expect(guest.getByRole("region", { name: "Danh sách mẫu" }).getByRole("listitem")).toHaveCount(templateIds.length - 1);
    await guest.goto("/");
    await expect(guest.getByRole("list", { name: "Các mẫu thiệp" }).getByRole("listitem")).toHaveCount(3);
    if (shotDir) await guest.screenshot({ path: `${shotDir}/mt-home.png` });
    await guest.goto("/tao-thiep");
    await guest.getByRole("button", { name: "Đổi mẫu", exact: true }).click();
    await expect(guest.getByRole("dialog").getByRole("button", { name: /^Rượu Vang/ })).toBeVisible();
    await expect(guest.getByRole("dialog").getByRole("button", { name: /^Vườn Sớm/ })).toHaveCount(0);
    expect((await guest.goto("/mau-thiep/vuon-som"))!.status()).toBe(200);
    expect((await guest.goto(`/${slug}`))!.status()).toBe(200);

    // Thiệp đã xuất bản bằng mẫu đó vẫn cập nhật được.
    await couple.goto("/tao-thiep");
    await expect(currentTemplate(couple)).toHaveText("Vườn Sớm");
    await couple.getByLabel("Tên chú rể trên bìa").fill("Khương");
    await expect(couple.getByText("Đã lưu trên máy này")).toBeVisible();
    await couple.getByRole("banner").getByRole("button", { name: "Cập nhật thiệp" }).click();
    await dialog(couple).getByRole("button", { name: "Cập nhật thiệp" }).click();
    await expect.poll(async () => (await createClient(url, secret).from("weddings").select("revision").eq("slug", slug).single()).data!.revision, { timeout: 15_000 }).toBe(2);

    // Người khác gửi thẳng yêu cầu xuất bản bằng mẫu trả phí thì máy chủ từ chối.
    const other = await browser.newContext({ baseURL });
    await signIn(other, await createUser());
    const body = published.postData()!.replaceAll(slug, newSlug());
    const answer = await other.request.post("/tao-thiep", { data: body, headers: { ...headers, "next-action": published.headers()["next-action"]!, "content-type": published.headers()["content-type"]! } });
    expect(await answer.text()).toContain("nhiều hơn gói đang có");

    // Người thường không lưu được danh mục; danh mục thiếu mẫu cũng bị từ chối.
    const rows = async () => (await createClient(url, secret).from("template_settings").select("template_id, is_visible, is_free, position").order("position")).data;
    const before = await rows();
    await send(couple, defaults);
    await send(page, defaults.slice(1));
    await send(page, defaults.map((t) => ({ ...t, visible: false })));
    expect(await rows()).toEqual(before);

    await visible.click();
    await saved(page);
    await dialog(page).getByRole("button", { name: "Đưa Vườn Sớm lên trước" }).click();
    await saved(page);
    await guest.goto("/mau-thiep");
    await expect(guest.getByRole("region", { name: "Danh sách mẫu" }).getByRole("heading", { level: 2 })).toHaveText(["Song Hỷ", "Vườn Sớm", "Rượu Vang", "Sóng Biển", "Giấy Trắng", "Cung Điện", "Đêm Paris", "Ngọc Trai", "Cẩm Tú Cầu", "Anh Đào", "Thiên Nga", "Trầu Cau", "Tử Đằng", "Hồ Điệp", "Phượng Hoàng", "Mộc Lan", "Phụng Vũ", "Minh Châu", "Đồi Xanh", "Long Phụng", "Lục Bảo", "Bạch Kim"]);

    // Mất mạng thì trả lại như cũ và báo rõ.
    await page.route("**/quan-tri/mau-thiep", (r) => (r.request().method() === "POST" ? r.abort() : r.continue()));
    await free.click();
    await expect(page.getByRole("alert").filter({ hasText: "trả lại như cũ" })).toBeVisible();
    await expect(free).not.toBeChecked();
    await page.unroute("**/quan-tri/mau-thiep");
  } finally {
    // Trả website về mặc định, kể cả khi test hỏng giữa chừng.
    expect((await send(page, defaults)).ok()).toBe(true);
    // Đọc lại một lần để bản nhớ trên đĩa cũng về mặc định; máy chủ tắt trước đó thì lượt test sau còn thấy thứ tự cũ.
    await page.request.get("/mau-thiep");
  }
});
