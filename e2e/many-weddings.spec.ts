import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { currentTemplate, pickTemplate } from "./templates";
import { sampleWedding } from "../src/lib/sample-wedding";
import { createUser, hasLocalSupabase, needSupabase, newSlug, secret, signIn, url } from "./supabase";

test.use({ contextOptions: { reducedMotion: "reduce" } });
test.skip(!hasLocalSupabase, needSupabase);

const dialog = (page: Page) => page.getByRole("dialog");
const groom = (page: Page) => page.getByLabel("Tên chú rể trên bìa");
const saved = (page: Page) => expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
const openAccount = (page: Page) => page.goto("/dang-nhap");
const openManage = (page: Page) => page.goto("/quan-ly-thiep");
/** Tên cặp đôi trong bảng (máy tính) hoặc danh sách (điện thoại); cái còn lại đang ẩn. */
const row = (page: Page, couple: string) => page.getByRole("region", { name: "Danh sách thiệp" }).locator("button[aria-haspopup]:visible", { hasText: couple });

async function create(page: Page, name: string) {
  await page.getByRole("button", { name: "Tạo thiệp mới" }).click();
  await expect(page).toHaveURL(/\/tao-thiep$/);
  await expect(groom(page)).toHaveValue("Trọng Phúc");
  await groom(page).fill(name);
  await saved(page);
}
async function publish(page: Page, slug: string) {
  await page.locator("header").getByRole("button", { name: /^(Xuất bản|Cập nhật) thiệp$/ }).click();
  await dialog(page).getByLabel("Đường link thiệp").fill(slug);
  await dialog(page).getByRole("button", { name: /^(Xuất bản|Cập nhật) thiệp$/ }).click();
  await expect(dialog(page).getByText("Thiệp đã lên mạng")).toBeVisible({ timeout: 15_000 });
}
async function edit(page: Page, couple: string) {
  await openManage(page);
  await row(page, couple).click();
  await dialog(page).getByRole("button", { name: "Sửa thiệp" }).click();
  await expect(page).toHaveURL(/\/tao-thiep$/);
}

test("quản trị tạo nhiều thiệp; chuyển qua lại không mất phần sửa dở; khách mời tách riêng từng thiệp", async ({ page, context }) => {
  test.setTimeout(90_000);
  const user = await createUser({}, true);
  const db = createClient(url, secret);
  const slugs = [newSlug(), newSlug(), newSlug()];
  await signIn(context, user);
  for (const [i, name] of ["Cặp Một", "Cặp Hai", "Cặp Ba"].entries()) {
    await openManage(page);
    await create(page, name);
    await publish(page, slugs[i]!);
  }
  const { data: rows } = await db.from("weddings").select("id, slug, revision").eq("owner_id", user.id).throwOnError();
  expect(rows!.map((r) => [r.slug, r.revision]).sort()).toEqual(slugs.map((s) => [s, 1]).sort());

  // Sửa dở thiệp một, soạn dở một thiệp mới, rồi quay lại thiệp một.
  await edit(page, "Cặp Một");
  await expect(groom(page)).toHaveValue("Cặp Một");
  await groom(page).fill("Một Sửa Dở");
  await saved(page);
  await openManage(page);
  await create(page, "Nháp Mới");
  await edit(page, "Cặp Một");
  await expect(groom(page)).toHaveValue("Một Sửa Dở");
  await publish(page, slugs[0]!);
  await openManage(page);
  await expect(page.getByRole("link", { name: "Đã xuất bản 3" })).toBeVisible();
  expect(await page.evaluate(() => [...document.querySelectorAll("main button, main a")].every((e) => e.getBoundingClientRect().right <= innerWidth))).toBe(true);
  await page.getByRole("link", { name: "Bản nháp 1" }).click();
  await page.getByRole("button", { name: "Nháp Mới" }).click();
  await expect(groom(page)).toHaveValue("Nháp Mới");
  await page.goto(`/${slugs[1]}`);
  await expect(page.getByRole("article")).toContainText("Cặp Hai");
  await page.goto(`/${slugs[0]}`);
  await expect(page.getByRole("article")).toContainText("Một Sửa Dở");

  const idOf = (slug: string) => rows!.find((r) => r.slug === slug)!.id as string;
  await db.from("rsvps").insert([0, 1].map((i) => ({ id: randomUUID(), wedding_id: idOf(slugs[i]!), guest_name: `Khách ${i + 1}`, side: "groom", attending: false, party_size: 0 }))).throwOnError();
  await page.goto(`/khach-moi?thiep=${idOf(slugs[1]!)}`);
  await expect(page.getByText("Khách 2")).toBeVisible();
  await expect(page.getByText("Khách 1")).toHaveCount(0);
  await page.getByLabel("Thiệp", { exact: true }).selectOption(idOf(slugs[0]!));
  await expect(page.getByText("Khách 1")).toBeVisible();
  await expect(page.getByText("Khách 2")).toHaveCount(0);
});

test("gói một thiệp thì chỉ có một thiệp, kể cả khi gọi cùng lúc", async ({ page, context }) => {
  const user = await createUser();
  const db = createClient(url, secret);
  const open = async () => (await db.rpc("open_wedding", { p_owner_id: user.id, p_limit: 1 }).throwOnError()).data as string;
  expect(new Set(await Promise.all([open(), open(), open(), open()])).size).toBe(1);

  await signIn(context, user);
  await page.goto("/tao-thiep");
  await saved(page);
  await publish(page, newSlug());
  expect(await open()).toBe((await db.from("weddings").select("id").eq("owner_id", user.id).single().throwOnError()).data!.id);
  await openAccount(page);
  await expect(page.getByRole("link", { name: "Sửa thiệp" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Tạo thiệp mới" })).toHaveCount(0);

  // Bản nháp làm lại từ đầu không trở thành thiệp thứ hai.
  await page.goto("/tao-thiep");
  await saved(page);
  page.on("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: "Xoá bản nháp và làm lại" }).click();
  await page.locator("header").getByRole("button", { name: "Xuất bản thiệp" }).click();
  await expect(dialog(page)).toContainText("Tài khoản này đã có một thiệp");
  await expect(dialog(page).getByRole("link", { name: "Nâng lên Trọn vẹn" })).toBeVisible();
});

test("gói Trọn vẹn tạo được hai thiệp, thiệp thứ hai cũng hưởng gói; đủ rồi thì dừng lại và mời nâng gói", async ({ page, context }) => {
  test.setTimeout(90_000);
  const user = await createUser();
  const db = createClient(url, secret);
  const { data: first } = await db.from("weddings").insert({ owner_id: user.id }).select("id").single().throwOnError();
  await db.rpc("grant_plan", { p_wedding_id: first!.id, p_plan: "full", p_admin_id: null, p_code: `WEDORA${randomUUID().replace(/[^a-z0-9]/g, "").slice(0, 6).toUpperCase()}` }).throwOnError();
  await signIn(context, user);
  await page.goto("/tao-thiep");
  await saved(page);
  await groom(page).fill("Cặp Một");
  await publish(page, newSlug());

  await page.goto("/nang-cap");
  await expect(page.locator("main")).toContainText("Đã tạo 1 trên 2 thiệp");
  await openAccount(page);
  await expect(page.getByRole("link", { name: "Sửa thiệp" })).toBeVisible();
  await page.getByRole("link", { name: /Quản lý thiệp.*Đã tạo 1 trên 2 thiệp/ }).click();
  await create(page, "Cặp Hai");
  // Mẫu trả phí, để chắc thiệp thứ hai cũng có gói.
  await pickTemplate(page, "Rượu Vang");
  await publish(page, newSlug());
  expect((await db.from("weddings").select("plan, revision").eq("owner_id", user.id).throwOnError()).data).toEqual([{ plan: "full", revision: 1 }, { plan: "full", revision: 1 }]);

  await openManage(page);
  await expect(page.locator("main")).toContainText("Đã tạo 2 trên 2 thiệp của gói Trọn vẹn");
  await expect(page.getByRole("button", { name: "Tạo thiệp mới" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Nâng lên Làm hộ để có 5 thiệp" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  // Bản nháp thứ ba: không ghi đè thiệp nào, kể cả khi gọi thẳng máy chủ.
  await page.goto("/tao-thiep");
  await saved(page);
  page.on("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: "Xoá bản nháp và làm lại" }).click();
  await page.locator("header").getByRole("button", { name: "Xuất bản thiệp" }).click();
  await expect(dialog(page)).toContainText("Bạn đã tạo đủ 2 thiệp của gói Trọn vẹn");
  await expect(dialog(page).getByRole("button", { name: /^(Xuất bản|Cập nhật) thiệp$/ })).toHaveCount(0);
  const ids = new Set((await db.from("weddings").select("id").eq("owner_id", user.id).throwOnError()).data!.map((w) => w.id as string));
  const again = await Promise.all([0, 1, 2].map(() => db.rpc("open_wedding", { p_owner_id: user.id, p_limit: 2 }).throwOnError()));
  expect(again.every((r) => ids.has(r.data))).toBe(true);
  expect((await db.from("weddings").select("id").eq("owner_id", user.id).throwOnError()).data).toHaveLength(2);

  // Xoá một thiệp thì gói vẫn còn và tạo thêm được.
  await openManage(page);
  await row(page, "Cặp Một").click();
  await dialog(page).getByRole("button", { name: "Xoá thiệp" }).click();
  await expect(dialog(page)).toContainText("Gói Trọn vẹn vẫn còn cho các thiệp khác");
  await dialog(page).getByRole("button", { name: "Xoá hẳn thiệp" }).click();
  await expect(page.getByText("Đã xoá thiệp Cặp Một")).toBeVisible();
  await expect(page.getByRole("button", { name: "Tạo thiệp mới" })).toBeVisible();
  await expect(page.locator("main")).toContainText("Đã tạo 1 trên 2 thiệp");
});

test("xem khách mời bằng mã thiệp của người khác thì không thấy gì của họ", async ({ page, context }) => {
  const db = createClient(url, secret);
  const other = await createUser();
  const { data } = await db.from("weddings").insert({ owner_id: other.id }).select("id").single().throwOnError();
  await db.from("rsvps").insert({ id: randomUUID(), wedding_id: data!.id, guest_name: "Khách Người Khác", side: "groom", attending: false, party_size: 0 }).throwOnError();
  await signIn(context, await createUser());
  await page.goto(`/khach-moi?thiep=${data!.id}`);
  await expect(page.getByText("Bạn chưa xuất bản thiệp")).toBeVisible();
  await expect(page.getByText("Khách Người Khác")).toHaveCount(0);
});

test("quản trị xuất bản được mẫu trả phí", async ({ page, context }) => {
  await signIn(context, await createUser({}, true));
  await page.goto("/tao-thiep");
  await saved(page);
  await pickTemplate(page, "Rượu Vang");
  const slug = newSlug();
  await publish(page, slug);
  expect((await page.goto(`/${slug}`))?.status()).toBe(200);
  await expect(page.getByRole("article")).toContainText("Trọng Phúc");
});

for (const admin of [true, false]) {
  test(`${admin ? "quản trị" : "tài khoản thường"} xoá hẳn thiệp: mất link, ảnh và câu trả lời, không đụng thiệp khác`, async ({ page, context, browser, baseURL }) => {
    const db = createClient(url, secret);
    const user = await createUser({}, admin);
    await signIn(context, user);
    await page.goto("/tao-thiep");
    await saved(page);
    await groom(page).fill("Sẽ Xoá");
    const slug = newSlug();
    await publish(page, slug);
    const { data } = await db.from("weddings").select("id").eq("owner_id", user.id).single().throwOnError();
    const id = data!.id as string;
    const photo = `${id}/${randomUUID()}/480.jpg`;
    expect((await db.storage.from("photos").upload(photo, new Blob(["x"], { type: "image/jpeg" }))).error).toBeNull();
    await db.from("rsvps").insert({ id: randomUUID(), wedding_id: id, guest_name: "Khách", side: "groom", attending: false, party_size: 0 }).throwOnError();

    await (admin ? openManage(page) : openAccount(page));
    if (admin) await row(page, "Sẽ Xoá").click();
    await page.getByRole("button", { name: "Xoá thiệp" }).click();
    await page.getByRole("button", { name: "Giữ lại thiệp" }).click();
    expect((await page.request.get(`/${slug}`)).status()).toBe(200);
    await page.getByRole("button", { name: "Xoá thiệp" }).click();
    const sent = page.waitForRequest((r) => r.method() === "POST" && r.postData() === JSON.stringify([id]));
    await page.getByRole("button", { name: "Xoá hẳn thiệp" }).click();
    const headers = (await sent).headers();
    await expect(page.getByText("Đã xoá thiệp Sẽ Xoá")).toBeVisible();
    await expect(page.getByRole("button", { name: /Xoá (hẳn )?thiệp/ })).toHaveCount(0);
    expect((await page.request.get(`/${slug}`)).status()).toBe(404);
    expect((await db.from("weddings").select("id").eq("id", id).throwOnError()).data).toEqual([]);
    expect((await db.from("rsvps").select("id").eq("wedding_id", id).throwOnError()).data).toEqual([]);
    expect((await db.storage.from("photos").list(id)).data).toEqual([]);
    await page.goto("/tao-thiep");
    await saved(page);
    await expect(groom(page)).toHaveValue("Trọng Phúc");
    // Xuất bản lại được, kể cả bằng đúng đường link cũ.
    await publish(page, slug);

    // Gửi lại đúng yêu cầu xoá từ tài khoản khác, hoặc khi chưa đăng nhập, thì không xoá được.
    const again = (await db.from("weddings").select("id").eq("owner_id", user.id).single().throwOnError()).data!.id as string;
    const post = { data: JSON.stringify([again]), headers: { "next-action": headers["next-action"]!, "content-type": headers["content-type"]!, accept: "text/x-component", origin: baseURL! } };
    const stranger = await browser.newContext({ baseURL });
    expect(await (await stranger.request.post("/dang-nhap", post)).text()).toContain("Phiên đăng nhập đã hết");
    await signIn(stranger, await createUser({}, true));
    expect(await (await stranger.request.post("/dang-nhap", post)).text()).toContain("Không tìm thấy thiệp này");
    expect((await page.request.get(`/${slug}`)).status()).toBe(200);
  });
}

test("tìm, lọc, sắp xếp, phân trang và tạm ẩn khi có nhiều thiệp", async ({ page, context }) => {
  const db = createClient(url, secret);
  const user = await createUser({}, true);
  const slugs: string[] = [];
  for (let i = 1; i <= 23; i++) {
    const { data: id } = await db.rpc("open_wedding", { p_owner_id: user.id, p_limit: null }).throwOnError();
    const slug = newSlug();
    slugs.push(slug);
    const name = i === 5 ? "Đặng Hữu Phước" : `Cặp ${String(i).padStart(2, "0")}`;
    await db.rpc("publish_invitation", { p_owner_id: user.id, p_wedding_id: id, p_base_revision: 0, p_slug: slug, p_template_id: "song-hy", p_content: { ...sampleWedding, groom: { ...sampleWedding.groom, displayName: name }, date: `2027-01-${String(i).padStart(2, "0")}` } }).throwOnError();
    if (i === 5) await db.from("rsvps").insert({ id: randomUUID(), wedding_id: id, guest_name: "Khách", side: "groom", attending: false, party_size: 0 }).throwOnError();
  }
  await signIn(context, user);
  await openManage(page);
  const names = row(page, "&");
  await expect(names).toHaveCount(20);
  await expect(names.first()).toContainText("Cặp 23");
  await page.getByRole("link", { name: "Trang 2", exact: true }).click();
  await expect(names).toHaveCount(3);

  // Gõ không dấu; đang ở trang hai thì về trang đầu.
  const search = page.getByLabel("Tìm thiệp");
  await search.pressSequentially("dang huu");
  await expect(names).toHaveCount(1);
  await expect(names).toContainText("Đặng Hữu Phước");
  await expect(page).toHaveURL(/\/quan-ly-thiep$/);
  await search.fill(`https://wedora.vn/${slugs[6]}?x=1`);
  await expect(names).toHaveCount(1);
  await expect(names).toContainText("Cặp 07");
  await search.fill("không có ai");
  await expect(page.getByText("Không tìm thấy thiệp")).toBeVisible();
  await page.getByRole("button", { name: "Bỏ tìm và lọc" }).click();
  await expect(names).toHaveCount(20);
  await expect(search).toHaveValue("");

  const select = page.getByLabel("Sắp xếp");
  const sort = async (option: string, column: string) => ((await select.isVisible()) ? select.selectOption({ label: option }) : page.getByRole("columnheader", { name: column }).getByRole("link").click());
  await sort("Ngày cưới sớm nhất", "Ngày cưới");
  await expect(names.first()).toContainText("Cặp 01");
  await sort("Nhiều trả lời nhất", "Trả lời");
  await expect(names.first()).toContainText("Đặng Hữu Phước");

  await names.first().click();
  await dialog(page).getByLabel("Khách xem được thiệp").click();
  await expect(dialog(page).getByText("Thiệp đang tạm ẩn")).toBeVisible();
  await expect(dialog(page).getByRole("link", { name: "Xem thiệp" })).toHaveCount(0);
  await dialog(page).getByRole("button", { name: "Đóng" }).click();
  await page.getByRole("link", { name: "Tạm ẩn 1" }).click();
  await expect(names).toHaveCount(1);
  await page.reload();
  await expect(names).toContainText("Đặng Hữu Phước");
  await expect(page.locator("body")).toContainText("Đang mở22");
  expect((await db.from("weddings").select("slug").eq("owner_id", user.id).eq("is_visible", false).throwOnError()).data).toEqual([{ slug: slugs[4] }]);
  expect(await page.evaluate(() => [...document.querySelectorAll("main *")].every((e) => e.getBoundingClientRect().right <= innerWidth + 1))).toBe(true);
});

test("quản trị bấm Dùng mẫu là bắt đầu thiệp mới đủ nội dung mẫu, bản đang sửa vẫn còn", async ({ page, context }) => {
  await signIn(context, await createUser({}, true));
  await page.goto("/tao-thiep");
  await saved(page);
  await groom(page).fill("Đang Dở");
  await saved(page);
  // Trang xem thử hỏi máy chủ về tài khoản rồi mới biết đây là quản trị.
  const account = page.waitForResponse((r) => r.request().method() === "POST" && r.url().endsWith("/mau-thiep/vuon-som"));
  await page.goto("/mau-thiep/vuon-som");
  await (await account).finished();
  await page.getByRole("link", { name: "Dùng mẫu" }).click();
  await expect(currentTemplate(page)).toHaveText("Vườn Sớm");
  await expect(groom(page)).toHaveValue("Trọng Phúc");
  await saved(page);
  await openManage(page);
  await page.getByRole("link", { name: /^Bản nháp/ }).click();
  await page.getByRole("button", { name: "Đang Dở" }).click();
  await expect(groom(page)).toHaveValue("Đang Dở");
});
