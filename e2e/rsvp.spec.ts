import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { sampleWedding } from "../src/lib/sample-wedding";
import type { PublishedContent } from "../src/lib/wedding";
import { createUser, directClient, hasLocalSupabase, needSupabase, newSlug, secret, signIn, url } from "./supabase";

test.skip(!hasLocalSupabase, needSupabase);

async function publishWedding(change: Partial<PublishedContent> = {}) {
  const owner = await createUser();
  const slug = newSlug();
  const admin = createClient(url, secret);
  const { data, error } = await admin.from("weddings").insert({ owner_id: owner.id }).select("id").single();
  if (error) throw error;
  const content = { ...sampleWedding, photos: [], ...change };
  const result = await admin.rpc("publish_invitation", { p_owner_id: owner.id, p_base_revision: 0, p_slug: slug, p_template_id: "song-hy", p_content: content });
  expect(result.data[0].status).toBe("ok");
  return { owner, slug, id: data.id as string, admin, content };
}

async function answer(page: Page, name: string, side: "Nhà trai" | "Nhà gái") {
  await page.getByLabel("Tên của bạn").fill(name);
  await page.getByRole("group", { name: "Bạn là khách của" }).getByText(side).click();
}
const send = (page: Page) => page.getByRole("button", { name: "Gửi câu trả lời" }).click();

test("khách trả lời không cần tài khoản, mở lại sửa được, cặp đôi thấy đúng tổng số", async ({ page, browser }) => {
  const { owner, slug } = await publishWedding();
  await page.goto(`/${slug}`);
  await send(page);
  await expect(page.getByText("Hãy nhập tên của bạn.")).toBeVisible();
  await answer(page, "Cô Hạnh", "Nhà gái");
  await page.getByText("Sẽ đến", { exact: true }).click();
  await send(page);
  await expect(page.getByText("Hãy chọn ít nhất một lễ")).toBeVisible();
  await page.getByRole("checkbox", { name: /Lễ vu quy/ }).check();
  await page.getByRole("checkbox", { name: /Tiệc cưới/ }).check();
  await page.getByRole("button", { name: "Thêm một người" }).click();
  await page.getByRole("button", { name: "Thêm một người" }).click();
  await page.getByLabel(/Ghi chú/).fill("Một người ăn chay");
  await send(page);
  await expect(page.getByText("Cảm ơn Cô Hạnh!")).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Sửa câu trả lời" }).click();
  await expect(page.getByLabel("Tên của bạn")).toHaveValue("Cô Hạnh");
  await page.getByRole("button", { name: "Bớt một người" }).click();
  await page.getByRole("checkbox", { name: /Lễ vu quy/ }).uncheck();
  await send(page);
  await expect(page.getByText("Hẹn gặp bạn, 2 người")).toBeVisible();

  const other = await (await browser.newContext()).newPage();
  await other.goto(`/${slug}`);
  await answer(other, "=HYPERLINK(1)", "Nhà trai");
  await other.getByText("Không đến được").click();
  await send(other);
  await expect(other.getByText("đã biết bạn không đến được")).toBeVisible();

  const context = await browser.newContext({ viewport: page.viewportSize() });
  await signIn(context, owner);
  const couple = await context.newPage();
  await couple.goto("/khach-moi");
  await expect(couple.getByText("2 câu trả lời, trong đó 1 người")).toBeVisible();
  const totals = couple.getByRole("region", { name: "Số người đến từng lễ" }).getByRole("listitem");
  await expect(totals).toHaveText([/Lễ vu quy0 người/, /Lễ thành hôn0 người/, /Tiệc cưới2 người.*Nhà trai 0, nhà gái 2/]);
  await expect(couple.getByText("Ghi chú: Một người ăn chay")).toBeVisible();
  expect(await couple.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  await couple.getByRole("button", { name: "Xoá câu trả lời của Cô Hạnh" }).click();
  await expect(totals.last()).toContainText("0 người");
  await couple.getByRole("button", { name: "Hoàn tác" }).click();
  await expect(totals.last()).toContainText("2 người");
  await couple.reload();
  await expect(totals.last()).toContainText("2 người");
});

test("hết hạn, ẩn phần này và đã cưới xong thì không nhận câu trả lời", async ({ page, browser }) => {
  const closed = await publishWedding({ rsvp: { deadline: "2020-01-01" } });
  await page.goto(`/${closed.slug}`);
  await expect(page.getByText("Đã hết hạn trả lời")).toBeVisible();
  await expect(page.getByRole("button", { name: "Gửi câu trả lời" })).toHaveCount(0);
  const past = sampleWedding.events.map((e) => ({ ...e, date: "2020-01-01" }));
  for (const change of [{ hidden: ["rsvp" as const] }, { date: "2020-01-01", events: past }]) {
    const { slug } = await publishWedding(change);
    await page.goto(`/${slug}`);
    await expect(page.getByRole("article")).toBeVisible();
    await expect(page.getByText("Bạn sẽ đến chứ?")).toHaveCount(0);
  }

  // Trang đã mở từ trước khi hết hạn: máy chủ vẫn phải từ chối.
  const open = await publishWedding();
  const guest = await (await browser.newContext()).newPage();
  await guest.goto(`/${open.slug}`);
  await answer(guest, "Khách trễ", "Nhà trai");
  await guest.getByText("Không đến được").click();
  await open.admin.from("weddings").update({ content: { ...open.content, rsvp: { deadline: "2020-01-01" } } }).eq("id", open.id);
  await send(guest);
  await expect(guest.getByRole("form").or(guest.locator("form")).getByRole("alert")).toContainText("Đã hết hạn trả lời");
  expect((await open.admin.from("rsvps").select("id").eq("wedding_id", open.id)).data).toEqual([]);
});

test("mất mạng thì giữ nội dung, gửi lại không tạo hai câu trả lời", async ({ page, context }) => {
  const { slug, id, admin } = await publishWedding();
  await page.goto(`/${slug}`);
  await answer(page, "Bạn Tiên", "Nhà gái");
  await page.getByText("Không đến được").click();
  // Máy chủ đã nhận nhưng khách không nhận được phản hồi.
  await page.route(`**/${slug}`, async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    await route.fetch();
    await route.abort();
  });
  await send(page);
  await expect(page.getByText("Chưa gửi được")).toBeVisible();
  await expect(page.getByLabel("Tên của bạn")).toHaveValue("Bạn Tiên");
  await context.unrouteAll();
  await page.unrouteAll();
  await send(page);
  await expect(page.getByText("Cảm ơn Bạn Tiên!")).toBeVisible();
  expect((await admin.from("rsvps").select("guest_name").eq("wedding_id", id)).data).toEqual([{ guest_name: "Bạn Tiên" }]);
});

test("giới hạn tần suất, và mã câu trả lời không dùng được ở đám cưới khác", async () => {
  const [a, b] = await Promise.all([publishWedding(), publishWedding()]);
  const submit = (weddingId: string, id: string, client = "x") =>
    a.admin.rpc("submit_rsvp", { p_wedding_id: weddingId, p_id: id, p_client_hash: client, p_guest_name: "Khách", p_side: "groom", p_attending: false, p_event_ids: [], p_party_size: 0, p_note: "" }).then((r) => r.data);
  const id = randomUUID();
  expect(await submit(a.id, id, "y")).toBe("ok");
  expect(await submit(b.id, id, "y")).toBe("not_found");
  const results = await Promise.all(Array.from({ length: 35 }, () => submit(a.id, randomUUID())));
  // Có thể rơi đúng lúc sang khung 10 phút mới, nên chỉ khẳng định là có chặn khi không bị vậy.
  expect(results.filter((r) => r === "ok").length).toBeLessThanOrEqual(30);
  expect(results).toContain("rate_limited");
  expect(await submit(a.id, randomUUID(), "mạng khác")).toBe("ok");
});

test("người lạ không đọc, sửa hay xoá được câu trả lời", async ({ page, context }) => {
  const [mine, theirs] = await Promise.all([publishWedding(), publishWedding()]);
  const row = { id: randomUUID(), wedding_id: mine.id, guest_name: "Khách Riêng Tư", side: "groom", attending: false, party_size: 0 };
  expect((await mine.admin.from("rsvps").insert(row)).error).toBeNull();
  const [anon, owner, stranger] = await Promise.all([directClient(), directClient(mine.owner), directClient(theirs.owner)]);
  expect((await anon.from("rsvps").select("id")).error).not.toBeNull();
  expect((await stranger.from("rsvps").select("id")).data).toEqual([]);
  expect((await owner.from("rsvps").select("id")).data).toEqual([{ id: row.id }]);
  for (const client of [anon, owner, stranger]) {
    expect((await client.from("rsvps").delete().eq("id", row.id)).error).not.toBeNull();
    expect((await client.from("rsvp_rate_limits").select("attempts")).error).not.toBeNull();
    expect((await client.rpc("submit_rsvp", { p_wedding_id: mine.id, p_id: randomUUID(), p_client_hash: "x", p_guest_name: "x", p_side: "groom", p_attending: false, p_event_ids: [], p_party_size: 0, p_note: "" })).error).not.toBeNull();
  }

  await page.goto("/khach-moi");
  await expect(page.getByText("Hãy đăng nhập để xem khách nào sẽ đến")).toBeVisible();
  await signIn(context, theirs.owner);
  await page.goto("/khach-moi");
  await expect(page.getByText("Chưa có khách nào trả lời")).toBeVisible();
  await page.goto(`/${mine.slug}`);
  expect(await page.content()).not.toContain("Khách Riêng Tư");
});
