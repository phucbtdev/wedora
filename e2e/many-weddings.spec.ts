import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { createUser, hasLocalSupabase, needSupabase, newSlug, secret, signIn, url } from "./supabase";

test.use({ contextOptions: { reducedMotion: "reduce" } });
test.skip(!hasLocalSupabase, needSupabase);

const dialog = (page: Page) => page.getByRole("dialog");
const groom = (page: Page) => page.getByLabel("Tên chú rể trên bìa");
const saved = (page: Page) => expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
const openAccount = (page: Page) => page.goto("/dang-nhap");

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
  await openAccount(page);
  await page.getByRole("button", { name: couple }).click();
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
    await openAccount(page);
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
  await openAccount(page);
  await create(page, "Nháp Mới");
  await edit(page, "Cặp Một");
  await expect(groom(page)).toHaveValue("Một Sửa Dở");
  await publish(page, slugs[0]!);
  await openAccount(page);
  await expect(page.getByRole("heading", { name: "Thiệp của tôi (3)" })).toBeVisible();
  expect(await page.evaluate(() => [...document.querySelectorAll("main button, main a")].every((e) => e.getBoundingClientRect().right <= innerWidth))).toBe(true);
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

test("tài khoản thường vẫn chỉ có một thiệp, kể cả khi gọi cùng lúc", async ({ page, context }) => {
  const user = await createUser();
  const db = createClient(url, secret);
  const open = async (p_unlimited: boolean) => (await db.rpc("open_wedding", { p_owner_id: user.id, p_unlimited }).throwOnError()).data as string;
  expect(new Set(await Promise.all([open(false), open(false), open(false), open(false)])).size).toBe(1);

  await signIn(context, user);
  await page.goto("/tao-thiep");
  await saved(page);
  await publish(page, newSlug());
  expect(await open(false)).toBe((await db.from("weddings").select("id").eq("owner_id", user.id).single().throwOnError()).data!.id);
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
  await page.locator("label", { hasText: "Rượu Vang" }).click();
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

    await openAccount(page);
    if (admin) await page.getByRole("button", { name: "Sẽ Xoá" }).click();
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
