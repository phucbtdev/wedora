import { randomUUID } from "node:crypto";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { directClient, hasLocalSupabase, needSupabase, publishWedding, signIn } from "./supabase";

// Vào thẳng thiệp, không qua màn mở; màn đó có test riêng.
test.use({ contextOptions: { reducedMotion: "reduce" } });
test.skip(!hasLocalSupabase, needSupabase);

type Wedding = Awaited<ReturnType<typeof publishWedding>>;
const addWish = async (w: Wedding, change: Record<string, unknown> = {}) => {
  const row = { id: randomUUID(), wedding_id: w.id, author: "Cô Hạnh", message: "Trăm năm hạnh phúc", ...change };
  await w.admin.from("wishes").insert(row).throwOnError();
  return row;
};
const stored = async (w: Wedding) => (await w.admin.from("wishes").select("author, message, approved_at").eq("wedding_id", w.id).throwOnError()).data!;
const form = (page: Page) => page.getByRole("form", { name: "Gửi lời chúc" });
async function tap(target: Locator) {
  await target.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await target.click();
}
const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);

test("khách viết lời chúc, cặp đôi duyệt rồi mới hiện; ẩn, xoá và hoàn tác được", async ({ page, browser }) => {
  const w = await publishWedding();
  await page.goto(`/${w.slug}`);
  await form(page).getByRole("button").click();
  await expect(form(page).getByRole("alert")).toHaveText("Hãy nhập tên của bạn.");
  await form(page).getByLabel("Tên người chúc").fill("Đặng Thuỷ Tiên");
  await form(page).getByRole("button").click();
  await expect(form(page).getByRole("alert")).toHaveText("Hãy viết lời chúc.");
  await form(page).getByLabel("Lời chúc", { exact: true }).fill("Chúc hai bạn <b>hạnh phúc</b>\nmãi mãi!");
  await form(page).getByRole("button").click();
  await expect(page.getByText("sau khi cô dâu, chú rể xem")).toBeVisible();
  // Tên vừa ghi được dùng luôn cho phần xác nhận tham dự.
  await expect(page.getByLabel("Tên của bạn")).toHaveValue("Đặng Thuỷ Tiên");

  const guest = await (await browser.newContext()).newPage();
  await guest.goto(`/${w.slug}`);
  await expect(form(guest)).toBeAttached();
  expect(await guest.content()).not.toContain("Đặng Thuỷ Tiên");

  const context = await browser.newContext({ viewport: page.viewportSize() });
  await signIn(context, w.owner);
  const couple = await context.newPage();
  await couple.goto("/khach-moi");
  await couple.getByRole("button", { name: "Lời chúc, có 1 lời chưa hiện" }).click();
  await noSideScroll(couple);
  await tap(couple.getByRole("button", { name: "Hiện trên thiệp: lời chúc của Đặng Thuỷ Tiên" }));
  await expect(couple.getByText("Bạn đã duyệt hết lời chúc.")).toBeVisible();
  await guest.reload();
  const list = guest.getByRole("list", { name: "Lời chúc đã nhận" });
  await expect(list).toContainText("Chúc hai bạn <b>hạnh phúc</b>");
  await expect(list).toContainText("Đặng Thuỷ Tiên");

  await tap(couple.getByRole("button", { name: "Đang hiện (1)" }));
  await tap(couple.getByRole("button", { name: /^Xoá: lời chúc/ }));
  await expect(couple.getByText("Chưa có lời chúc nào", { exact: true })).toBeVisible();
  await guest.reload();
  await expect(form(guest)).toBeAttached();
  await expect(list).toHaveCount(0);
  await couple.getByRole("button", { name: "Hoàn tác" }).click();
  await tap(couple.getByRole("button", { name: /^Ẩn khỏi thiệp/ }));
  await expect(couple.getByText("1 chưa hiện, 0 đang hiện trên thiệp")).toBeVisible();
});

test("tự hiện lời chúc mới: khách thấy ngay; link riêng ký bằng tên trong danh sách; tắt lại là phải duyệt", async ({ page, context }) => {
  const w = await publishWedding();
  await signIn(context, w.owner);
  await page.goto("/khach-moi");
  await page.getByRole("button", { name: "Lời chúc", exact: true }).click();
  const auto = page.getByRole("checkbox", { name: "Tự hiện lời chúc mới" });
  await auto.click();
  await expect(page.getByText("Đang bật. Ai có link")).toBeVisible();

  const code = randomUUID().replace(/[^a-f2-9]/g, "").padEnd(12, "z").slice(0, 12);
  await w.admin.from("guests").insert({ id: randomUUID(), wedding_id: w.id, code, name: "Nguyễn Văn Hùng", salutation: "Bác Hùng và gia đình", side: "groom", max_party: 2 }).throwOnError();
  await page.goto(`/${w.slug}?k=${code}`);
  await expect(form(page).getByLabel("Tên người chúc")).toHaveCount(0);
  await form(page).getByLabel("Lời chúc", { exact: true }).fill("Mừng hai cháu");
  await form(page).getByRole("button").click();
  await expect(page.getByText("Lời chúc đã hiện ở bên dưới.")).toBeVisible();
  await expect(page.getByRole("list", { name: "Lời chúc đã nhận" })).toContainText("Mừng hai cháuBác Hùng và gia đình");

  await page.goto("/khach-moi");
  await page.getByRole("button", { name: "Lời chúc", exact: true }).click();
  await auto.click();
  await expect(page.getByText("Đang tắt. Lời chúc chỉ hiện")).toBeVisible();
  await page.goto(`/${w.slug}?k=${code}`);
  await form(page).getByLabel("Lời chúc", { exact: true }).fill("Lời thứ hai");
  await form(page).getByRole("button").click();
  await expect(page.getByText("sau khi cô dâu, chú rể xem")).toBeVisible();
  expect((await stored(w)).filter((x) => x.approved_at)).toHaveLength(1);
});

test("mất mạng thì giữ nội dung và không gửi trùng; ẩn phần này thì máy chủ cũng không nhận", async ({ page }) => {
  const w = await publishWedding();
  await page.goto(`/${w.slug}`);
  await form(page).getByLabel("Tên người chúc").fill("Lan");
  await form(page).getByLabel("Lời chúc", { exact: true }).fill("Chúc mừng");
  // Máy chủ đã nhận nhưng khách không nhận được phản hồi.
  await page.route(`**/${w.slug}`, async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    await route.fetch();
    await route.abort();
  });
  await form(page).getByRole("button").click();
  await expect(page.getByText("Chưa gửi được")).toBeVisible();
  await page.unrouteAll();
  await form(page).getByRole("button").click();
  await expect(page.getByText("Cảm ơn lời chúc của bạn!")).toBeVisible();
  expect(await stored(w)).toHaveLength(1);

  await page.getByRole("button", { name: "Viết thêm lời chúc" }).click();
  await form(page).getByLabel("Lời chúc", { exact: true }).fill("Lần nữa");
  await w.admin.from("weddings").update({ content: { ...w.content, hidden: ["wishes"] } }).eq("id", w.id).throwOnError();
  await form(page).getByRole("button").click();
  await expect(page.getByText("hiện không nhận lời chúc")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("article")).toBeVisible();
  await expect(form(page)).toHaveCount(0);
  expect(await stored(w)).toHaveLength(1);
});

test("nhiều lời chúc thì xem thêm từng đợt, đủ và không lặp; duyệt hết một lần", async ({ page, context }) => {
  const w = await publishWedding();
  await w.admin.from("wishes").insert(Array.from({ length: 23 }, (_, i) => ({ id: randomUUID(), wedding_id: w.id, author: `Khách ${i}`, message: `Lời số ${i}`, created_at: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString() }))).throwOnError();
  await signIn(context, w.owner);
  await page.goto("/khach-moi");
  await page.getByRole("button", { name: /Lời chúc, có 23/ }).click();
  await page.getByRole("button", { name: "Hiện cả 23 lời chúc" }).click();
  await expect(page.getByText("0 chưa hiện, 23 đang hiện trên thiệp")).toBeVisible();
  await page.goto(`/${w.slug}`);
  const items = page.getByRole("list", { name: "Lời chúc đã nhận" }).getByRole("listitem");
  await expect(items).toHaveCount(10);
  await expect(items.first()).toContainText("Lời số 22");
  const more = page.getByRole("button", { name: "Xem thêm lời chúc" });
  await more.click();
  await expect(items).toHaveCount(20);
  await more.click();
  await expect(items).toHaveCount(23);
  await expect(more).toHaveCount(0);
  await noSideScroll(page);
});

test("người lạ không đọc hay sửa được lời chúc, giới hạn tần suất, mã không dùng được ở đám cưới khác", async () => {
  const [mine, theirs] = await Promise.all([publishWedding(), publishWedding()]);
  const wish = await addWish(mine);
  const [anon, owner, stranger] = await Promise.all([directClient(), directClient(mine.owner), directClient(theirs.owner)]);
  expect((await anon.from("wishes").select("id")).error).not.toBeNull();
  expect((await stranger.from("wishes").select("id")).data).toEqual([]);
  expect((await owner.from("wishes").select("id")).data).toEqual([{ id: wish.id }]);
  const args = (wedding: string, id: string = randomUUID()) => ({ p_wedding_id: wedding, p_id: id, p_client_hash: "x", p_author: "x", p_message: "x" });
  for (const client of [anon, owner, stranger]) {
    expect((await client.from("wishes").update({ approved_at: new Date().toISOString() }).eq("id", wish.id)).error).not.toBeNull();
    expect((await client.rpc("submit_wish", args(mine.id))).error).not.toBeNull();
  }
  expect((await mine.admin.rpc("submit_wish", args(theirs.id, wish.id))).data).toBe("not_found");
  const results = await Promise.all(Array.from({ length: 35 }, () => mine.admin.rpc("submit_wish", args(mine.id)).then((r) => r.data)));
  expect(results.filter((r) => r === "waiting").length).toBeLessThanOrEqual(30);
  expect(results).toContain("rate_limited");
});
