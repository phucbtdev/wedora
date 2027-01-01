import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { sampleWedding } from "../src/lib/sample-wedding";
import { createUser, directClient, hasLocalSupabase, needSupabase, newSlug, secret, signIn, url } from "./supabase";

test.use({ contextOptions: { reducedMotion: "reduce" } });
test.skip(!hasLocalSupabase, needSupabase);

const SECRETS = ["999888777666", "Chủ Tài Khoản Kín", "Cha Kín Danh", "Địa Chỉ Kín"];
const card = (page: Page, slug: string) => page.getByRole("list", { name: "Các cặp đôi" }).locator(`a[href="/${slug}"]`);
const listing = (page: Page) => page.getByRole("checkbox", { name: "Hiện trên trang Các cặp đôi" });

/** Có người khác mở trang đúng lúc đang đổi thì bản lưu cũ có thể còn thêm vài giây, nên tải lại cho tới khi đúng. */
const expectOnWall = (page: Page, slug: string, count: number) =>
  expect(async () => {
    await page.goto("/cap-doi");
    await expect(card(page, slug)).toHaveCount(count, { timeout: 500 });
  }).toPass({ timeout: 15_000 });

async function publishedWedding(groom = "Khương", admin = false) {
  const owner = await createUser({}, admin);
  const db = createClient(url, secret);
  const { data } = await db.from("weddings").insert({ owner_id: owner.id }).select("id").single().throwOnError();
  const slug = newSlug();
  const content = {
    ...sampleWedding,
    groom: { ...sampleWedding.groom, displayName: groom, father: "Cha Kín Danh" },
    events: sampleWedding.events.map((e) => ({ ...e, address: "Địa Chỉ Kín" })),
    gifts: [{ id: "g", owner: "Chủ Tài Khoản Kín", bank: "Ngân hàng", account: "999888777666" }],
  };
  await db.rpc("publish_invitation", { p_owner_id: owner.id, p_base_revision: 0, p_slug: slug, p_template_id: "song-hy", p_content: content }).throwOnError();
  return { owner, slug, db, id: data!.id as string };
}

test("mặc định không hiện; bật thì hiện và mở được thiệp, trang không lộ thông tin riêng; tắt thì mất", async ({ page, context, browser, baseURL }) => {
  const { owner, slug } = await publishedWedding();
  const visitor = await (await browser.newContext({ baseURL, reducedMotion: "reduce" })).newPage();
  await visitor.goto("/cap-doi");
  await expect(card(visitor, slug)).toHaveCount(0);

  await signIn(context, owner);
  await page.goto("/dang-nhap");
  await expect(listing(page)).not.toBeChecked();
  await expect(page.getByText("ai vào Wedora cũng mở được thiệp của bạn")).toBeVisible();
  await listing(page).click();
  await expect(page.getByRole("link", { name: "Xem trang Các cặp đôi" })).toBeVisible();

  await expectOnWall(visitor, slug, 1);
  const html = await (await visitor.goto("/cap-doi"))!.text();
  for (const s of SECRETS) expect(html).not.toContain(s);
  expect(html).toMatch(/<meta name="robots" content="noindex/);
  await expect(card(visitor, slug)).toContainText("Khương & Ngọc Tiền");
  await expect(card(visitor, slug)).toContainText("17.10.2027");
  expect(await visitor.evaluate(() => [...document.querySelectorAll("main li")].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }))).toBe(true);
  await card(visitor, slug).click();
  await expect(visitor).toHaveURL(new RegExp(`/${slug}$`));

  await page.reload();
  await expect(listing(page)).toBeChecked();
  await listing(page).click();
  await expect(page.getByRole("link", { name: "Xem trang Các cặp đôi" })).toHaveCount(0);
  await expectOnWall(visitor, slug, 0);
});

test("trang lưu sẵn đổi theo khi thiệp được bật, ẩn, hiện lại, khoá, mở khoá và xoá", async ({ page, context, browser, baseURL }) => {
  test.setTimeout(90_000);
  // Quản trị sở hữu thiệp thì thử được cả công tắc của cặp đôi lẫn việc khoá.
  const { owner, slug } = await publishedWedding("Khương", true);
  const visitor = await (await browser.newContext({ baseURL, reducedMotion: "reduce" })).newPage();
  const shown = (count: number) => expectOnWall(visitor, slug, count);
  await shown(0);
  await signIn(context, owner);
  const openRow = async () => {
    await page.goto("/quan-ly-thiep");
    await page.getByRole("region", { name: "Danh sách thiệp" }).locator("button[aria-haspopup]:visible").first().click();
  };
  const visible = page.getByRole("checkbox", { name: "Khách xem được thiệp" });
  await openRow();
  await listing(page).click();
  await shown(1);
  await visible.click();
  await shown(0);
  await visible.click();
  await shown(1);

  const sheet = page.getByRole("dialog");
  const twice = async (name: string) => { for (let i = 0; i < 2; i++) await sheet.getByRole("button", { name, exact: true }).click(); };
  await page.goto(`/quan-tri/dam-cuoi?q=${slug}`);
  await page.getByRole("button", { name: /Khương/ }).click();
  await twice("Khoá thiệp");
  await shown(0);
  await twice("Mở khoá thiệp");
  await shown(1);

  await openRow();
  await page.getByRole("button", { name: "Xoá thiệp" }).click();
  await page.getByRole("button", { name: "Xoá hẳn thiệp" }).click();
  await shown(0);
});

test("xuất bản lại thiệp đang ẩn vẫn giữ lựa chọn hiện trên trang Các cặp đôi", async () => {
  const { owner, slug, db, id } = await publishedWedding();
  await db.from("weddings").update({ listed_at: new Date().toISOString(), is_visible: false }).eq("id", id).throwOnError();
  await db.rpc("publish_invitation", { p_owner_id: owner.id, p_base_revision: 1, p_slug: slug, p_template_id: "song-hy", p_content: sampleWedding }).throwOnError();
  const { data } = await db.from("weddings").select("listed_at, is_visible").eq("id", id).single().throwOnError();
  expect(data).toMatchObject({ is_visible: true, listed_at: expect.any(String) });
});

test("không bật được thay cho người khác, kể cả gọi thẳng máy chủ hay cơ sở dữ liệu", async ({ page, context, browser, baseURL }) => {
  const mine = await publishedWedding();
  const other = await publishedWedding();
  const listedAt = async (id: string) => (await mine.db.from("weddings").select("listed_at").eq("id", id).single().throwOnError()).data!.listed_at as string | null;

  await signIn(context, mine.owner);
  await page.goto("/dang-nhap");
  const sent = page.waitForRequest((r) => r.method() === "POST" && r.postData() === JSON.stringify([mine.id, true]));
  await listing(page).click();
  const call = await sent;
  await expect.poll(() => listedAt(mine.id)).not.toBeNull();
  expect(await listedAt(other.id)).toBeNull();

  const headers = { "next-action": call.headers()["next-action"]!, "content-type": call.headers()["content-type"]!, accept: "text/x-component", origin: baseURL! };
  // Đang đăng nhập nhưng gửi mã thiệp của người khác.
  expect(await (await page.request.post("/dang-nhap", { data: JSON.stringify([other.id, true]), headers })).text()).toContain("Không tìm thấy thiệp này");
  expect(await listedAt(other.id)).toBeNull();

  // Người chưa đăng nhập gửi lại đúng yêu cầu đó thì bị từ chối.
  await mine.db.from("weddings").update({ listed_at: null }).eq("id", mine.id).throwOnError();
  const anon = await browser.newContext({ baseURL });
  const answer = await anon.request.post("/dang-nhap", { data: JSON.stringify([mine.id, true]), headers });
  expect(await answer.text()).toContain("Phiên đăng nhập đã hết");
  expect(await listedAt(mine.id)).toBeNull();

  const direct = await directClient(mine.owner);
  for (const id of [mine.id, other.id]) expect((await direct.from("weddings").update({ listed_at: new Date().toISOString() }).eq("id", id)).error).not.toBeNull();
});
