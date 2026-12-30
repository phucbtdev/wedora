import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { directClient, hasLocalSupabase, needSupabase, publishWedding, signIn } from "./supabase";

test.use({ contextOptions: { reducedMotion: "reduce" } });
test.skip(!hasLocalSupabase, needSupabase);

type Wedding = Awaited<ReturnType<typeof publishWedding>>;
const answer = (w: Wedding, name: string, id: string = randomUUID()) =>
  w.admin.rpc("submit_rsvp", { p_wedding_id: w.id, p_id: id, p_client_hash: "x", p_guest_name: name, p_side: "bride", p_attending: false, p_event_ids: [], p_party_size: 0, p_note: "" }).throwOnError();
const wish = (w: Wedding, author: string) =>
  w.admin.rpc("submit_wish", { p_wedding_id: w.id, p_id: randomUUID(), p_client_hash: "x", p_author: author, p_message: "Chúc mừng" }).throwOnError();
const avatar = (page: Page, news: number) => page.getByRole("button", { name: news ? `Tài khoản, ${news} tin mới từ khách` : "Tài khoản", exact: true });
const marked = (page: Page, name: string) => page.getByRole("listitem").filter({ hasText: name }).getByText("Mới", { exact: true });
const news = async (w: Wedding) => (await w.admin.rpc("wedding_news", { p_owner_id: w.owner.id }).throwOnError()).data;

test("báo số tin mới, mở đúng mục, xem rồi thì hết báo; khách sửa thì báo lại", async ({ page, context, isMobile }) => {
  const w = await publishWedding();
  const id = randomUUID();
  await answer(w, "Bác Hùng", id);
  await answer(w, "Cô Hạnh");
  await wish(w, "Đặng Hữu Phước");
  await signIn(context, w.owner);
  await page.goto("/");
  await avatar(page, 3).click();
  await expect(page.getByRole("link", { name: "Khách mời, 3 mới" })).toBeVisible();
  await page.goto("/tao-thiep");
  if (isMobile) {
    await expect(page.getByRole("navigation", { name: "Khu quản lý" }).getByRole("link", { name: "Khách mời, 3 mới" })).toBeVisible();
    await page.getByRole("navigation", { name: "Khu quản lý" }).getByRole("link", { name: "Khách mời, 3 mới" }).click();
  } else await page.goto("/khach-moi");

  // Mở thẳng mục có tin; đánh dấu đã xem mà nhãn vẫn còn để đọc.
  await expect(page.getByRole("button", { name: /^Trả lời \(2\)/ })).toHaveAttribute("aria-pressed", "true");
  await expect(marked(page, "Bác Hùng")).toBeVisible();
  await expect.poll(() => news(w)).toEqual([{ wedding_id: w.id, answers: 0, wishes: 1 }]);
  await expect(marked(page, "Bác Hùng")).toBeVisible();
  await page.getByRole("button", { name: "Lời chúc, 1 mới, có 1 lời chưa hiện" }).click();
  await expect(marked(page, "Đặng Hữu Phước")).toBeVisible();
  await expect.poll(() => news(w)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);

  await page.goto("/");
  await expect(avatar(page, 0)).toBeVisible();
  await answer(w, "Bác Hùng", id);
  await page.reload();
  await expect(avatar(page, 1)).toBeVisible();
  await page.goto("/khach-moi");
  await expect(marked(page, "Bác Hùng")).toBeVisible();
  await expect(marked(page, "Cô Hạnh")).toHaveCount(0);
});

test("cặp đôi ghi giúp khách thì không tự báo; tài khoản khác không thấy và không đánh dấu được", async () => {
  const [w, other] = await Promise.all([publishWedding(), publishWedding()]);
  const guest = randomUUID();
  await w.admin.from("guests").insert({ id: guest, wedding_id: w.id, code: "abcdefgh2345".split("").sort(() => Math.random() - 0.5).join(""), name: "Lan", side: "groom", max_party: 1 }).throwOnError();
  const reply = (hash: string | null) => w.admin.rpc("submit_guest_rsvp", { p_wedding_id: w.id, p_guest_id: guest, p_client_hash: hash, p_attending: false, p_event_ids: [], p_party_size: 0, p_note: "" }).throwOnError();
  await reply(null);
  expect(await news(w)).toEqual([]);
  await reply("x");
  expect(await news(w)).toEqual([{ wedding_id: w.id, answers: 1, wishes: 0 }]);
  expect(await news(other)).toEqual([]);
  const [anon, stranger] = await Promise.all([directClient(), directClient(other.owner)]);
  for (const client of [anon, stranger]) {
    expect((await client.rpc("wedding_news", { p_owner_id: w.owner.id })).error).not.toBeNull();
    expect((await client.from("weddings").update({ answers_seen_at: new Date().toISOString() }).eq("id", w.id)).error).not.toBeNull();
  }
});

test("quay lại trang sau một lúc thì thấy câu trả lời mới mà không phải tải lại", async ({ page, context }) => {
  const w = await publishWedding();
  await signIn(context, w.owner);
  await page.clock.install();
  await page.goto("/khach-moi");
  await expect(page.getByRole("button", { name: "Trả lời (0)" })).toBeVisible();
  const look = (hidden: boolean) => page.evaluate((h) => { Object.defineProperty(document, "hidden", { value: h, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }, hidden);
  await look(true);
  await answer(w, "Bác Hùng");
  await page.clock.fastForward(60_000);
  await look(false);
  await page.getByRole("button", { name: "Trả lời (1), 1 mới" }).click();
  await expect(marked(page, "Bác Hùng")).toBeVisible();
});
