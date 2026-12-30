import { randomUUID } from "node:crypto";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { directClient, hasLocalSupabase, needSupabase, publishWedding, signIn } from "./supabase";
import { templateIds } from "./templates";

// Vào thẳng thiệp, không qua màn mở; màn đó có test riêng.
test.use({ contextOptions: { reducedMotion: "reduce" } });
test.skip(!hasLocalSupabase, needSupabase);

type Wedding = Awaited<ReturnType<typeof publishWedding>>;
const newCode = () => randomUUID().replace(/[^a-f2-9]/g, "").padEnd(12, "z").slice(0, 12);
async function addGuest(w: Wedding, change: Record<string, unknown> = {}) {
  const row = { id: randomUUID(), wedding_id: w.id, code: newCode(), name: "Nguyễn Văn Hùng", salutation: "Bác Hùng và gia đình", side: "groom", max_party: 3, note: "RIÊNG TƯ", ...change };
  await w.admin.from("guests").insert(row).throwOnError();
  return row;
}
const rows = async (w: Wedding) => (await w.admin.from("rsvps").select("guest_id, guest_name, attending, party_size, note").eq("wedding_id", w.id).throwOnError()).data;
async function tap(target: Locator) {
  await target.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await target.click();
}
const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);

test("link riêng hiện tên khách, trả lời không cần nhập tên, sửa được trên máy khác", async ({ page, browser }) => {
  const w = await publishWedding();
  const g = await addGuest(w);
  await page.goto(`/${w.slug}?k=${g.code}`);
  await expect(page.getByRole("strong").filter({ hasText: "Bác Hùng và gia đình" })).toBeVisible();
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", new RegExp(`k=${g.code}$`));
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", /^Kính mời Bác Hùng và gia đình/);
  expect(await page.content()).not.toContain("RIÊNG TƯ");
  await expect(page.getByLabel("Tên của bạn")).toHaveCount(0);

  await page.getByText("Sẽ đến", { exact: true }).click();
  await page.getByRole("checkbox", { name: /Tiệc cưới/ }).check();
  const more = page.getByRole("button", { name: "Thêm một người" });
  await more.click();
  await more.click();
  await expect(more).toBeDisabled();
  await page.getByRole("button", { name: "Gửi câu trả lời" }).click();
  await expect(page.getByText("Cảm ơn Bác Hùng và gia đình!")).toBeVisible();

  const other = await (await browser.newContext()).newPage();
  await other.goto(`/${w.slug}?k=${g.code}`);
  await expect(other.getByText("Hẹn gặp bạn, 3 người")).toBeVisible();
  await other.getByRole("button", { name: "Sửa câu trả lời" }).click();
  await other.getByText("Không đến được").click();
  await other.getByRole("button", { name: "Gửi câu trả lời" }).click();
  await expect(other.getByText("đã biết bạn không đến được")).toBeVisible();
  expect(await rows(w)).toEqual([{ guest_id: g.id, guest_name: "Nguyễn Văn Hùng", attending: false, party_size: 0, note: "" }]);

  // Link chung và mã sai không lộ tên hay câu trả lời của khách nào.
  for (const path of [`/${w.slug}`, `/${w.slug}?k=zzzzzzzzzzzz`, `/${(await publishWedding()).slug}?k=${g.code}`]) {
    expect((await other.goto(path))!.status()).toBe(200);
    await expect(other.getByLabel("Tên của bạn")).toBeVisible();
    expect(await other.content()).not.toContain("Bác Hùng");
  }
});

test("đổi link hoặc giảm số người sau khi khách đã mở trang thì máy chủ từ chối", async ({ page }) => {
  const w = await publishWedding();
  const g = await addGuest(w);
  await page.goto(`/${w.slug}?k=${g.code}`);
  await page.getByText("Sẽ đến", { exact: true }).click();
  await page.getByRole("checkbox", { name: /Tiệc cưới/ }).check();
  await page.getByRole("button", { name: "Thêm một người" }).click();
  await w.admin.from("guests").update({ max_party: 1 }).eq("id", g.id).throwOnError();
  await page.getByRole("button", { name: "Gửi câu trả lời" }).click();
  await expect(page.getByText("dành cho tối đa 1 người")).toBeVisible();
  await w.admin.from("guests").update({ code: newCode() }).eq("id", g.id).throwOnError();
  await page.getByRole("button", { name: "Gửi câu trả lời" }).click();
  await expect(page.getByText("Link mời này đã được thay")).toBeVisible();
  expect(await rows(w)).toEqual([]);
});

test("cặp đôi thêm từng người, dán danh sách, gửi lời mời, ghi câu trả lời, đổi link và xoá", async ({ page, context }) => {
  const w = await publishWedding();
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await signIn(context, w.owner);
  await page.goto("/khach-moi");
  await expect(page.getByText("Còn thêm được 50 khách.")).toBeVisible();
  const sheet = page.getByRole("dialog");

  await page.getByRole("button", { name: "Thêm khách" }).click();
  await sheet.getByRole("button", { name: "Thêm khách" }).click();
  await expect(sheet.getByRole("alert")).toHaveText("Hãy nhập tên khách.");
  await sheet.getByLabel("Tên khách").fill("Trần Thị Hạnh");
  await sheet.getByLabel(/Cách gọi/).fill("Cô Hạnh");
  await expect(sheet.getByText("Trân trọng kính mời Cô Hạnh")).toBeVisible();
  await sheet.getByText("Nhà gái").click();
  await sheet.getByRole("button", { name: "Thêm khách" }).click();
  await expect(sheet.getByText("Đã thêm Cô Hạnh.")).toBeVisible();
  await expect(sheet.getByLabel("Tên khách")).toHaveValue("");
  await sheet.getByRole("button", { name: "Đóng" }).click();

  await page.getByRole("button", { name: "Dán danh sách" }).click();
  const box = sheet.getByLabel("Danh sách khách", { exact: true });
  await box.fill("Trần Thị Hạnh\tCô Hạnh\tNhà gái\t2\nLê Minh Đức\tAnh Đức\tNhà nội\t1");
  await expect(sheet.getByText("1 dòng cần sửa")).toBeVisible();
  await expect(sheet.getByText("Bỏ qua 1 dòng trùng")).toBeVisible();
  await sheet.getByRole("button", { name: "Thêm vào danh sách" }).click();
  await expect(sheet.getByRole("alert")).toContainText("Hãy sửa các dòng lỗi");
  await box.fill("Lê Minh Đức\tAnh Đức\tNhà trai\t1\nNguyễn Hoàng Bảo Khánh Thuỷ Tiên Phương Anh");
  await sheet.getByRole("button", { name: "Thêm 2 khách" }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByText("3 chưa gửi, 0 chờ trả lời, 0 đã trả lời")).toBeVisible();
  await noSideScroll(page);

  await page.getByLabel("Tìm khách").fill("duc");
  await expect(page.getByRole("heading", { name: "Danh sách (1)" })).toBeVisible();
  const duc = page.getByRole("button", { name: /Lê Minh Đức/ });
  await tap(duc);
  await sheet.getByRole("button", { name: "Sao chép lời mời" }).click();
  await expect(sheet.getByText("Đã sao chép")).toBeVisible();
  const invite = await page.evaluate(() => navigator.clipboard.readText());
  expect(invite).toContain("Trân trọng kính mời Anh Đức đến dự lễ cưới");
  const link = invite.match(/\/\S+\?k=[a-z2-9]{12}$/)![0].replace(/^\/\/[^/]+/, "");
  const sent = sheet.getByRole("checkbox", { name: "Đã gửi lời mời" });
  await sent.click();
  await expect(sent).toBeChecked();

  await sheet.getByRole("button", { name: "Ghi câu trả lời giúp khách" }).click();
  await sheet.getByRole("button", { name: "Lưu câu trả lời" }).click();
  await expect(sheet.getByRole("alert")).toContainText("ít nhất một lễ");
  await sheet.getByRole("checkbox", { name: "Tiệc cưới" }).check();
  await sheet.getByLabel("Số người đến").fill("2");
  await sheet.getByRole("button", { name: "Lưu câu trả lời" }).click();
  await expect(sheet.getByText("Sẽ đến, 2 người")).toBeVisible();

  await sheet.getByRole("button", { name: "Sửa thông tin" }).click();
  await sheet.getByLabel(/Cách gọi/).fill("Vợ chồng anh Đức");
  await sheet.getByRole("button", { name: "Lưu thay đổi" }).click();
  await expect(sheet.getByText("Vợ chồng anh Đức", { exact: true })).toBeVisible();

  await sheet.getByRole("button", { name: "Đổi link riêng" }).click();
  await sheet.getByRole("button", { name: "Đổi link", exact: true }).click();
  await expect(sent).toBeVisible();
  const old = await context.newPage();
  await old.goto(link);
  await expect(old.getByLabel("Tên của bạn")).toBeVisible();
  await old.close();

  await sheet.getByRole("button", { name: "Xoá khỏi danh sách" }).click();
  await expect(duc).toHaveCount(0);
  await expect(page.getByText("2 chưa gửi, 0 chờ trả lời, 0 đã trả lời")).toBeVisible();
  await page.getByRole("button", { name: "Hoàn tác" }).click();
  await expect(duc).toBeVisible();
  await page.getByRole("button", { name: "Trả lời (1)" }).click();
  await expect(page.getByText("1 câu trả lời, 0 khách báo bận")).toBeVisible();
});

test("ghép câu trả lời từ link chung với khách, và bỏ ghép", async ({ page, context }) => {
  const w = await publishWedding();
  await addGuest(w);
  await w.admin.from("rsvps").insert({ id: randomUUID(), wedding_id: w.id, guest_name: "nguyen van hung", side: "bride", attending: false, party_size: 0 }).throwOnError();
  await signIn(context, w.owner);
  await page.goto("/khach-moi");
  await page.getByRole("button", { name: "Trả lời (1)" }).click();
  await tap(page.getByRole("button", { name: /1 câu trả lời chưa đối chiếu/ }));
  await tap(page.getByRole("button", { name: /nguyen van hung/ }));
  const sheet = page.getByRole("dialog");
  // Trùng tên không dấu nên được chọn sẵn.
  await sheet.getByRole("button", { name: "Ghép với khách này" }).click();
  await expect(sheet.getByText("Đã ghép với Nguyễn Văn Hùng")).toBeVisible();
  await expect(sheet).toContainText("Khách củaNhà trai");
  await sheet.getByRole("button", { name: "Bỏ ghép" }).click();
  await expect(sheet.getByRole("button", { name: "Ghép với khách này" })).toBeVisible();
  expect((await rows(w))![0]!.guest_id).toBeNull();
});

test("người lạ không đọc hay sửa được danh sách khách, và giới hạn số khách không lách được", async ({ page, context }) => {
  const [mine, theirs] = await Promise.all([publishWedding(), publishWedding()]);
  const g = await addGuest(mine);
  const [anon, owner, stranger] = await Promise.all([directClient(), directClient(mine.owner), directClient(theirs.owner)]);
  expect((await anon.from("guests").select("id")).error).not.toBeNull();
  expect((await stranger.from("guests").select("id")).data).toEqual([]);
  expect((await owner.from("guests").select("id")).data).toEqual([{ id: g.id }]);
  for (const client of [anon, owner, stranger]) {
    expect((await client.from("guests").update({ name: "x" }).eq("id", g.id)).error).not.toBeNull();
    expect((await client.rpc("add_guests", { p_wedding_id: mine.id, p_limit: 9999, p_guests: [] })).error).not.toBeNull();
    expect((await client.rpc("submit_guest_rsvp", { p_wedding_id: mine.id, p_guest_id: g.id, p_client_hash: null, p_attending: false, p_event_ids: [], p_party_size: 0, p_note: "" })).error).not.toBeNull();
    expect((await client.rpc("match_rsvp", { p_wedding_id: mine.id, p_rsvp_id: g.id, p_guest_id: g.id })).error).not.toBeNull();
  }

  // Khách của đám cưới khác không ghép hay trả lời được qua đám cưới này.
  const cross = { p_wedding_id: theirs.id, p_guest_id: g.id };
  expect((await mine.admin.rpc("submit_guest_rsvp", { ...cross, p_client_hash: null, p_attending: false, p_event_ids: [], p_party_size: 0, p_note: "" })).data).toBe("not_found");
  expect((await mine.admin.rpc("match_rsvp", { ...cross, p_rsvp_id: randomUUID() })).data).toBe("not_found");

  const many = (n: number) => Array.from({ length: n }, (_, position) => ({ id: randomUUID(), code: newCode(), name: `Khách ${position}`, salutation: "", side: "bride", max_party: 1, note: "", position }));
  const add = (p_guests: unknown) => mine.admin.rpc("add_guests", { p_wedding_id: mine.id, p_limit: 50, p_guests }).then((r) => r.data);
  expect(await add(many(50))).toBe("full");
  const batch = many(49);
  expect(await add(batch)).toBe("ok");
  // Gửi lại cùng danh sách khi mạng chập chờn: không thêm lần nữa, cũng không báo đầy.
  expect(await add(batch)).toBe("ok");
  expect(await add(many(1))).toBe("full");

  await signIn(context, mine.owner);
  await page.goto("/khach-moi");
  await expect(page.getByText("Đã đủ 50 khách.")).toBeVisible();
  await noSideScroll(page);
});

test.describe("màn mở thiệp", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });
  test("ghi tên khách, tên dài vẫn bấm mở được", async ({ page }) => {
    const w = await publishWedding();
    const name = "Ông Nguyễn Hoàng Bảo Khánh, bà Trần Thị Thuỷ Tiên cùng toàn thể gia đình hai bên";
    const g = await addGuest(w, { salutation: name.slice(0, 80) });
    await page.goto(`/${w.slug}?k=${g.code}`);
    const opening = page.locator("[data-opening]");
    await expect(opening.getByText(name.slice(0, 80))).toBeVisible();
    await opening.getByRole("button", { name: "Mở thiệp" }).click();
    await expect(opening).toBeHidden();
  });
});

test.describe("link chung, khách tự ghi tên", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });
  test("thiệp gọi tên, điền sẵn khi trả lời, nhớ cho lần sau; bỏ trống vẫn mở được", async ({ page, browser }) => {
    const w = await publishWedding({ askName: true });
    await page.goto(`/${w.slug}`);
    const opening = page.locator("[data-opening]");
    const box = opening.getByLabel(/Bạn tên gì/);
    await expect(opening.getByRole("button", { name: "Mở thiệp" })).toBeInViewport({ ratio: 1 });
    await box.fill("  Đặng Thuỷ <b>Tiên</b> ");
    await box.press("Enter");
    await expect(opening).toBeHidden();
    await expect(page.getByRole("strong").filter({ hasText: "Đặng Thuỷ <b>Tiên</b>" })).toBeVisible();
    await expect(page.getByLabel("Tên của bạn")).toHaveValue("Đặng Thuỷ <b>Tiên</b>");

    await page.reload();
    await expect(box).toHaveValue("Đặng Thuỷ <b>Tiên</b>");
    await box.fill("");
    await opening.getByRole("button", { name: "Mở thiệp" }).click();
    await expect(opening).toBeHidden();
    await expect(page.getByText("Thân gửi")).toHaveCount(0);
    await expect(page.getByLabel("Tên của bạn")).toHaveValue("");

    // Link riêng đã có tên nên không hỏi, và không lấy tên người khác vừa ghi trên cùng máy.
    const g = await addGuest(w);
    await page.goto(`/${w.slug}?k=${g.code}`);
    await expect(opening.getByText("Bác Hùng và gia đình")).toBeVisible();
    await expect(box).toHaveCount(0);

    // Trình duyệt chặn lưu trữ thì vẫn gọi tên được.
    const blocked = await (await browser.newContext()).newPage();
    await blocked.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new Error("chặn"); } }));
    await blocked.goto(`/${w.slug}`);
    await blocked.getByLabel(/Bạn tên gì/).fill("Lan");
    await blocked.getByRole("button", { name: "Mở thiệp" }).click();
    await expect(blocked.getByRole("strong").filter({ hasText: "Lan" })).toBeVisible();
  });
  test("mặc định không hỏi tên; bật trong trình sửa thì bản xem thử hỏi và gọi tên", async ({ page }) => {
    const w = await publishWedding();
    await page.goto(`/${w.slug}`);
    const opening = page.locator("[data-opening]");
    await expect(opening.getByRole("button", { name: "Mở thiệp" })).toBeVisible();
    await expect(opening.getByRole("textbox")).toHaveCount(0);

    await page.goto("/tao-thiep");
    const mood = page.locator("#phan-mood");
    await mood.locator("summary").click();
    const ask = mood.getByRole("checkbox", { name: "Hỏi tên khách khi mở thiệp" });
    await expect(ask).not.toBeChecked();
    await ask.click();
    await expect(ask).toBeChecked();
    await mood.getByRole("link", { name: "Xem thử như khách" }).click();
    await opening.getByLabel(/Bạn tên gì/).fill("Lan");
    await opening.getByRole("button", { name: "Mở thiệp" }).click();
    await expect(page.getByRole("strong").filter({ hasText: "Lan" })).toBeVisible();
  });
  test("màn hình thấp vẫn thấy trọn nút mở ở mọi mẫu", async ({ page }) => {
    const w = await publishWedding({ askName: true });
    await page.setViewportSize({ width: 360, height: 620 });
    for (const template_id of templateIds) {
      await w.admin.from("weddings").update({ template_id }).eq("id", w.id).throwOnError();
      await page.goto(`/${w.slug}`);
      await expect(page.getByRole("button", { name: "Mở thiệp" }), template_id).toBeInViewport({ ratio: 1 });
    }
  });
});
