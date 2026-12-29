import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { sampleWedding } from "../src/lib/sample-wedding";
import type { PublishedContent } from "../src/lib/wedding";
import { createUser, directClient, hasLocalSupabase, needSupabase, newSlug, secret, signIn, url } from "./supabase";

// Vào thẳng thiệp, không qua màn mở; màn đó có test riêng trong opening.spec.ts.
test.use({ contextOptions: { reducedMotion: "reduce" } });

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
/** Thẻ `body` cắt phần tràn nên `scrollWidth` không cho biết nội dung có bị khuất bên phải hay không. */
const expectNothingCutOff = async (page: Page) =>
  expect(await page.locator("main").evaluate((main) => [...main.querySelectorAll("*:not(.sr-only)")].filter((el) => el.getBoundingClientRect().right > innerWidth + 1).map((el) => el.outerHTML.slice(0, 80)))).toEqual([]);
/** Đưa ra giữa màn hình trước khi bấm, vì thanh tab nằm đè lên phần dưới. */
async function tap(target: Locator) {
  await target.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await target.click();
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
  await page.getByLabel(/Ghi chú/).fill("Một người ăn chay, một bé ba tuổi cần ghế trẻ em, xin ngồi gần cửa ra vào");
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
  await expect(couple.getByText("2 câu trả lời, 1 khách báo bận")).toBeVisible();
  const totals = couple.getByRole("region", { name: "Số người theo lễ" }).getByRole("listitem");
  await expect(totals).toHaveText([/Lễ vu quy.*0 người/, /Lễ thành hôn.*0 người/, /Tiệc cưới.*Nhà trai 0, nhà gái 2.*2 người/]);
  await expect(couple.getByText("Ghi chú: Một người ăn chay")).toBeVisible();
  await expectNothingCutOff(couple);

  const guest = couple.getByRole("button", { name: /Cô Hạnh/ });
  const declined = couple.getByRole("button", { name: /HYPERLINK/ });
  await tap(couple.getByRole("button", { name: "Báo bận", exact: true }));
  await expect(declined).toBeVisible();
  await expect(guest).toHaveCount(0);
  await couple.getByLabel("Khách của").selectOption("bride");
  await expect(couple.getByText("Không có câu trả lời nào trong nhóm này")).toBeVisible();
  await tap(couple.getByRole("button", { name: "Tất cả", exact: true }));
  await expect(guest).toBeVisible();
  await expect(declined).toHaveCount(0);

  const sheet = couple.getByRole("dialog");
  await tap(guest);
  await expect(sheet).toContainText("Tham dựTiệc cưới");
  await expect(sheet).toContainText("Khách củaNhà gái");
  await expect(sheet).toContainText("Một người ăn chay");
  await couple.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(guest).toBeFocused();

  await couple.getByRole("button", { name: "Việc khác" }).click();
  const file = couple.waitForEvent("download");
  await couple.getByRole("button", { name: "Tải file cho Excel" }).click();
  expect((await file).suggestedFilename()).toBe("khach-tra-loi.csv");
  await expect(sheet).toHaveCount(0);

  await tap(guest);
  await sheet.getByRole("button", { name: "Xoá câu trả lời" }).click();
  await expect(sheet).toHaveCount(0);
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

test("thanh tab trên điện thoại, kéo tấm chi tiết xuống để đóng", async ({ page, context }, info) => {
  const { owner, id, admin } = await publishWedding();
  await admin.from("rsvps").insert({ id: randomUUID(), wedding_id: id, guest_name: "Nguyễn Hoàng Bảo Khánh Thuỷ Tiên Phương Anh", side: "groom", attending: true, party_size: 3, event_ids: ["khong-con"] }).throwOnError();
  await signIn(context, owner);
  await page.goto("/khach-moi");
  await expect(page.getByText("1 câu trả lời, 0 khách báo bận")).toBeVisible();
  await expectNothingCutOff(page);
  const tabs = page.getByRole("navigation", { name: "Khu quản lý" });
  if (info.project.name === "may-tinh") {
    await expect(tabs).toBeHidden();
    await expect(page.getByRole("banner")).toBeVisible();
    return;
  }
  await expect(page.getByRole("banner")).toBeHidden();
  await expect(tabs.getByRole("link", { name: "Khách mời" })).toHaveAttribute("aria-current", "page");
  // Cuộn hết trang thì dòng cuối phải nằm trên thanh tab.
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  const [row, bar] = [await page.getByRole("button", { name: /Nguyễn Hoàng/ }).boundingBox(), await tabs.boundingBox()];
  expect(row!.y + row!.height).toBeLessThan(bar!.y);
  if (info.project.name === "dien-thoai") {
    await tap(page.getByRole("button", { name: /Nguyễn Hoàng/ }));
    const sheet = page.getByRole("dialog");
    await expect(sheet).toContainText("Lễ đã bị xoá khỏi thiệp");
    const pull = (distance: number) => sheet.getByRole("heading").evaluate((el, dy) => {
      const y = el.getBoundingClientRect().top;
      const fire = (type: string, clientY: number) => el.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === "touchend" ? [] : [new Touch({ identifier: 1, target: el, clientX: 50, clientY })] }));
      fire("touchstart", y);
      fire("touchmove", y + dy);
      return new Promise<void>((done) => setTimeout(() => { fire("touchend", y); done(); }, 100));
    }, distance);
    await pull(30);
    await expect(sheet).toBeVisible();
    await pull(200);
    await expect(sheet).toHaveCount(0);
  }
  await tabs.getByRole("link", { name: "Tài khoản" }).click();
  await expect(page.getByText(owner.email)).toBeVisible();
  await tabs.getByRole("link", { name: "Thiệp", exact: true }).click();
  await expect(page).toHaveURL(/tao-thiep/);
});
