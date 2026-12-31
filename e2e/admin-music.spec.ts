import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { sampleWedding } from "../src/lib/sample-wedding";
import { createUser, hasLocalSupabase, needSupabase, newSlug, secret, signIn, url } from "./supabase";

// Chạy sau các test khác (xem playwright.config.ts), vì đổi kho nhạc là đổi cả website.
test.skip(!hasLocalSupabase, needSupabase);

const db = createClient(url || "http://localhost", secret || "x");
const sheet = (page: Page) => page.getByRole("dialog");
const card = (page: Page, name: string) => page.getByRole("list", { name: "Các bản nhạc" }).getByRole("listitem", { name, exact: true });
const says = (page: Page, text: string) => expect(page.getByRole("status").filter({ hasText: text })).toBeVisible();
const sounding = (page: Page) => page.evaluate(() => [...document.querySelectorAll("audio")].filter((a) => !a.paused && a.currentTime > 0).map((a) => a.src));
const shotDir = process.env.SHOT_DIR;

test("thêm nhạc, gắn cho mẫu, cặp đôi chọn được; ẩn thì thiệp đang dùng vẫn phát; đang dùng thì không xoá được", async ({ page, context, browser, baseURL }) => {
  test.setTimeout(90_000);
  const name = `Chiều ${crypto.randomUUID().slice(0, 6)}`;
  const slug = newSlug();
  let id = "";
  const assign = async (track: string) => {
    await page.goto("/quan-tri/mau-thiep");
    await page.getByRole("list", { name: "Các mẫu thiệp" }).getByRole("listitem", { name: "Vườn Sớm" }).getByRole("button").click();
    await sheet(page).getByLabel("Nhạc của mẫu").selectOption({ label: track });
    await says(page, `Mẫu này giờ phát bản ${track}`);
  };
  await signIn(context, await createUser({}, true));
  await page.goto("/quan-tri/mau-thiep");
  await page.getByRole("navigation", { name: "Kho mẫu" }).getByRole("link", { name: "Nhạc" }).click();
  await card(page, "Trăm năm").getByRole("button", { name: "Xem Trăm năm" }).click();
  await expect(sheet(page)).toContainText("Song Hỷ");
  await expect(sheet(page).getByRole("button", { name: "Sửa thông tin" })).toBeVisible();
  await expect(sheet(page).getByRole("button", { name: /Xoá/ })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(sheet(page)).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  if (shotDir) for (const [w, h] of [[1280, 900], [390, 844], [360, 740]] as const) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(400); await page.screenshot({ path: `${shotDir}/nh-${w}.png`, fullPage: w > 1000 }); }

  try {
    await page.getByRole("button", { name: "Thêm nhạc" }).click();
    const submit = sheet(page).getByRole("button", { name: "Tải lên và thêm" });
    await submit.click();
    await expect(sheet(page).getByRole("alert")).toContainText("chọn một file MP3");
    if (shotDir) await page.screenshot({ path: `${shotDir}/nh-form.png` });
    const file = sheet(page).getByLabel("File nhạc");
    await file.setInputFiles({ name: "gia.mp3", mimeType: "audio/mpeg", buffer: Buffer.from("không phải nhạc") });
    await submit.click();
    await expect(sheet(page).getByRole("alert")).toContainText("không phát được");
    await file.setInputFiles({ name: "to.mp3", mimeType: "audio/mpeg", buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
    await submit.click();
    await expect(sheet(page).getByRole("alert")).toContainText("lớn hơn 5 MB");
    await file.setInputFiles("public/nhac/nang-som.mp3");
    await sheet(page).getByLabel("Tên bản nhạc").fill(name);
    await submit.click();
    await expect(sheet(page).getByRole("alert")).toContainText("ghi nguồn");
    await expect(sheet(page).getByLabel("Tên bản nhạc")).toHaveValue(name);
    await sheet(page).getByLabel("Nguồn và quyền sử dụng").fill("Bí mật nội bộ");
    await submit.click();
    await says(page, `Đã thêm bản ${name}`);
    id = (await db.from("music_tracks").select("id").eq("name", name).single().throwOnError()).data!.id;
    await card(page, name).getByRole("button", { name: "Bật nhạc" }).click();
    await expect.poll(async () => (await sounding(page))[0] ?? "").toContain(`${id}.mp3`);

    // Gắn cho mẫu: trang xem thử phát bản mới. Đang gắn thì không xoá được.
    await assign(name);
    const guest = await (await browser.newContext({ baseURL, reducedMotion: "reduce" })).newPage();
    await guest.goto("/mau-thiep/vuon-som");
    await expect(guest.locator("audio")).toHaveAttribute("src", new RegExp(id));
    expect(await guest.content()).not.toContain("Bí mật nội bộ");
    await page.goto("/quan-tri/nhac");
    await card(page, name).getByRole("button", { name: `Xem ${name}` }).click();
    await sheet(page).getByRole("button", { name: "Xoá bản nhạc" }).click();
    await sheet(page).getByRole("button", { name: "Xoá bản nhạc" }).click();
    await expect(sheet(page).getByRole("alert")).toContainText("đang là nhạc của một mẫu");
    await sheet(page).getByRole("button", { name: "Để nguyên" }).click();
    await assign("Nắng sớm");
    // Trang dựng sẵn phải đổi theo ngay. Lần xem này cũng ghi lại trang đúng, cho lần chạy test sau trên cùng bản build.
    await guest.goto("/mau-thiep/vuon-som");
    await expect(guest.locator("audio")).toHaveAttribute("src", "/nhac/nang-som.mp3");

    // Cặp đôi chọn được trong trình sửa; thiệp đã chọn thì ẩn vẫn phát và không xoá được.
    await guest.goto("/tao-thiep");
    await expect(guest.getByText("Đã lưu trên máy này")).toBeVisible();
    await guest.locator("#phan-mood summary").click();
    await guest.getByRole("radio", { name }).check();
    await expect(guest.locator("#phan-mood audio")).toHaveAttribute("src", new RegExp(id));
    const owner = await createUser();
    await db.from("weddings").insert({ owner_id: owner.id }).throwOnError();
    await db.rpc("publish_invitation", { p_owner_id: owner.id, p_base_revision: 0, p_slug: slug, p_template_id: "song-hy", p_content: { ...sampleWedding, gifts: [], music: id } }).throwOnError();
    await page.goto("/quan-tri/nhac");
    await card(page, name).getByRole("button", { name: `Xem ${name}` }).click();
    await sheet(page).getByRole("checkbox").click();
    await says(page, `Đã ẩn bản ${name}`);
    await expect(sheet(page)).toContainText("1 thiệp");
    await guest.goto(`/${slug}`);
    await expect(guest.getByRole("article").locator("audio")).toHaveAttribute("src", new RegExp(id));
    const fresh = await (await browser.newContext({ baseURL })).newPage();
    await fresh.goto("/tao-thiep");
    await expect(fresh.getByText("Đã lưu trên máy này")).toBeVisible();
    await fresh.locator("#phan-mood summary").click();
    await expect(fresh.getByRole("radio", { name: /Trăm năm Đàn/ })).toBeVisible();
    await expect(fresh.getByRole("radio", { name })).toHaveCount(0);
    await sheet(page).getByRole("button", { name: "Xoá bản nhạc" }).click();
    const sent = page.waitForRequest((r) => r.method() === "POST" && (r.postData() ?? "").includes('"remove"'));
    await sheet(page).getByRole("button", { name: "Xoá bản nhạc" }).click();
    const headers = (await sent).headers();
    await expect(sheet(page).getByRole("alert")).toContainText("Đang có thiệp dùng");

    // Người thường gọi thẳng máy chủ thì không đổi được gì, và không tải thẳng lên kho được.
    const plain = await browser.newContext({ baseURL });
    await signIn(plain, owner);
    await db.from("weddings").delete().eq("owner_id", owner.id).throwOnError();
    const answer = await plain.request.post("/quan-tri/nhac", { data: JSON.stringify([{ change: "remove", id }]), headers: { "next-action": headers["next-action"]!, "content-type": headers["content-type"]!, accept: "text/x-component", origin: baseURL! } });
    expect(await answer.text()).toContain("Phiên quản trị đã hết");
    expect((await db.from("music_tracks").select("id").eq("id", id)).data).toHaveLength(1);

    await sheet(page).getByRole("button", { name: "Xoá bản nhạc" }).click();
    await says(page, `Đã xoá bản ${name}`);
    await expect(card(page, name)).toHaveCount(0);
    expect((await db.storage.from("music").exists(`${id}.mp3`)).data).toBe(false);
  } finally {
    // Trả kho nhạc về như cũ, kể cả khi test hỏng giữa chừng.
    await db.from("template_music").delete().neq("template_id", "");
    if (id) await db.from("music_tracks").delete().eq("id", id);
  }
});
