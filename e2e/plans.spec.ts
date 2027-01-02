import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { pickTemplate } from "./templates";
import { createUser, directClient, hasLocalSupabase, needSupabase, newSlug, publishWedding, signIn } from "./supabase";

test.use({ contextOptions: { reducedMotion: "reduce" } });
test.skip(!hasLocalSupabase, needSupabase);

const dialog = (page: Page) => page.getByRole("dialog");
const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
const code = () => `WEDORA${randomUUID().replace(/[^a-z0-9]/g, "").slice(0, 6).toUpperCase()}`;

test("trang chủ có ba gói với giá hiện tại; bấm Làm hộ khi chưa đăng nhập thì thấy đúng gói và nút Google", async ({ page }) => {
  await page.goto("/");
  const pricing = page.locator("#bang-gia");
  await expect(pricing.getByRole("heading", { level: 3 })).toHaveText(["Miễn phí", "Trọn vẹn", "Làm hộ"]);
  await expect(pricing).toContainText("179.000đ");
  await expect(pricing).toContainText("379.000đ");
  await noSideScroll(page);
  await pricing.getByRole("link", { name: "Đăng ký làm hộ" }).click();
  await expect(page.getByRole("radio", { name: "Làm hộ" })).toBeChecked();
  await expect(page.getByRole("region", { name: "Chọn gói" })).toContainText("379.000đ");
  await expect(page.getByRole("button", { name: "Tiếp tục với Google" })).toBeVisible();
  await noSideScroll(page);
});

test("từ hộp xuất bản tới đăng ký, báo chuyển tiền, quản trị mở gói, rồi xuất bản được bằng mẫu trả phí", async ({ page, context, browser, baseURL }) => {
  test.setTimeout(90_000);
  const user = await createUser();
  await signIn(context, user);
  await page.goto("/tao-thiep");
  await expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
  await pickTemplate(page, "Rượu Vang");
  await page.locator("header").getByRole("button", { name: "Xuất bản thiệp" }).click();
  await expect(dialog(page)).toContainText("mẫu Rượu Vang");
  await expect(dialog(page)).toContainText("179.000đ");
  await dialog(page).getByRole("link", { name: "Đăng ký gói Trọn vẹn" }).click();
  await page.getByRole("button", { name: "Đăng ký và xem cách chuyển tiền" }).click();
  await expect(page.getByRole("heading", { name: "Chuyển 179.000đ cho gói Trọn vẹn" })).toBeVisible();
  const order = (await page.getByText(/^WEDORA[A-Z0-9]{6}$/).first().textContent())!;
  await noSideScroll(page);

  // Đổi ý sang gói khác: đơn cũ huỷ, đơn mới có mã mới.
  await page.getByRole("button", { name: "Huỷ hoặc đổi gói" }).click();
  await page.getByRole("button", { name: "Huỷ đăng ký" }).click();
  await page.getByRole("button", { name: "Đăng ký và xem cách chuyển tiền" }).click();
  await expect(page.getByRole("heading", { name: "Chuyển 179.000đ cho gói Trọn vẹn" })).toBeVisible();
  const second = (await page.getByText(/^WEDORA[A-Z0-9]{6}$/).first().textContent())!;
  expect(second).not.toBe(order);

  // Quản trị thấy tiền trong sao kê rồi mở gói; mở hai lần vẫn một kết quả.
  const adminContext = await browser.newContext({ baseURL, viewport: page.viewportSize(), reducedMotion: "reduce" });
  await signIn(adminContext, await createUser({}, true));
  const admin = await adminContext.newPage();
  await admin.goto(`/quan-tri/goi?q=${second}`);
  await expect(admin.getByRole("button", { name: new RegExp(second) })).toBeVisible();
  await noSideScroll(admin);
  await admin.getByRole("button", { name: new RegExp(second) }).click();
  await dialog(admin).getByRole("button", { name: "Đã nhận tiền, mở gói" }).click();
  await expect(dialog(admin)).toContainText("179.000đ");
  await dialog(admin).getByRole("button", { name: "Đã nhận tiền, mở gói" }).click();
  await expect(dialog(admin).getByText("Đã mở gói")).toBeVisible();
  await expect(dialog(admin).getByRole("button", { name: "Đã nhận tiền, mở gói" })).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole("heading", { name: "Gói Trọn vẹn đang mở" })).toBeVisible();
  await noSideScroll(page);
  await page.getByRole("link", { name: "Xuất bản thiệp" }).click();
  const slug = newSlug();
  await dialog(page).getByLabel("Đường link thiệp").fill(slug);
  await dialog(page).getByRole("button", { name: "Xuất bản thiệp" }).click();
  await expect(dialog(page).getByText("Thiệp đã lên mạng")).toBeVisible({ timeout: 15_000 });

  // Tắt dòng "Tạo bằng Wedora" là khách không thấy nữa.
  const guest = await (await browser.newContext({ baseURL, reducedMotion: "reduce" })).newPage();
  await guest.goto(`/${slug}`);
  await expect(guest.getByText("Tạo bằng Wedora")).toHaveCount(1);
  await page.goto("/nang-cap");
  await page.getByRole("checkbox", { name: "Ẩn dòng Tạo bằng Wedora" }).click();
  await expect.poll(async () => { await guest.reload(); return guest.getByText("Tạo bằng Wedora").count(); }).toBe(0);

  // Thu hồi: về gói miễn phí, thiệp vẫn mở và dòng chữ hiện lại.
  await dialog(admin).getByRole("button", { name: "Thu hồi gói" }).click();
  await dialog(admin).getByRole("button", { name: "Thu hồi gói" }).click();
  await expect(dialog(admin).getByText("Đã thu hồi")).toBeVisible();
  await expect.poll(async () => { await guest.reload(); return guest.getByText("Tạo bằng Wedora").count(); }, { timeout: 15_000 }).toBe(1);
});

test("khách báo đã chuyển thì chờ kiểm tra; bị huỷ thì được chỉ cách liên hệ", async ({ page, context }) => {
  const user = await createUser();
  await signIn(context, user);
  await page.goto("/nang-cap?goi=tron-ven");
  await page.getByRole("button", { name: "Đăng ký và xem cách chuyển tiền" }).click();
  await expect(page.getByRole("region", { name: "Chuyển khoản" })).toBeVisible();
  const { admin } = await publishWedding();
  await admin.from("orders").update({ status: "reported", reported_at: new Date().toISOString() }).eq("owner_id", user.id).throwOnError();
  await page.reload();
  await expect(page.getByText("Wedora đang kiểm tra khoản chuyển")).toBeVisible();
  await expect(page.getByRole("button", { name: "Huỷ hoặc đổi gói" })).toHaveCount(0);
  await noSideScroll(page);
  const { data } = await admin.from("orders").select("id").eq("owner_id", user.id).single().throwOnError();
  await admin.rpc("settle_order", { p_order_id: data.id, p_admin_id: null, p_paid: false }).throwOnError();
  await page.getByRole("button", { name: "Kiểm tra lại" }).click();
  await expect(page.getByText("đừng chuyển lần nữa")).toBeVisible();
});

test("người dùng không tự mở gói hay xem đơn được khi gọi thẳng cơ sở dữ liệu", async () => {
  const { owner, id, admin } = await publishWedding();
  await admin.rpc("create_order", { p_owner_id: owner.id, p_wedding_id: id, p_from_plan: "free", p_plan: "full", p_amount: 179000, p_code: code() }).throwOnError();
  const direct = await directClient(owner);
  for (const table of ["orders", "plan_settings", "payment_account"]) expect((await direct.from(table).select("*")).error, table).not.toBeNull();
  await direct.from("weddings").update({ plan: "assisted" }).eq("id", id);
  for (const [fn, args] of [["grant_plan", { p_wedding_id: id, p_plan: "full", p_admin_id: owner.id, p_code: code() }], ["billing_totals", {}]] as const) expect((await direct.rpc(fn, args)).error, fn).not.toBeNull();
  expect((await admin.from("weddings").select("plan").eq("id", id).single()).data!.plan).toBe("free");
});

test("đơn hàng: một đơn mở mỗi thiệp, mở gói lặp lại vẫn một kết quả", async () => {
  const { owner, id, admin } = await publishWedding();
  const order = (p_plan: string, p_amount: number, p_from_plan = "free", p_owner_id = owner.id) => admin.rpc("create_order", { p_owner_id, p_wedding_id: id, p_from_plan, p_plan, p_amount, p_code: code() }).throwOnError().then((r) => r.data);
  const open = () => admin.from("orders").select("id, plan, amount").eq("wedding_id", id).in("status", ["pending", "reported"]).throwOnError().then((r) => r.data!);
  const settle = (p_order_id: string, p_paid = true) => admin.rpc("settle_order", { p_order_id, p_admin_id: null, p_paid }).throwOnError().then((r) => r.data);
  const plan = async () => (await admin.from("weddings").select("plan").eq("id", id).single().throwOnError()).data!.plan;

  expect(await order("full", 1000, "free", (await createUser()).id)).toBe("not_found");
  expect(await Promise.all([order("full", 1000), order("full", 1000)])).toEqual(["ok", "ok"]);
  const [first, ...rest] = await open();
  expect(rest).toEqual([]);
  expect(await order("assisted", 3000)).toBe("ok");
  expect((await open()).map((o) => o.plan)).toEqual(["assisted"]);
  // Khách lỡ huỷ sau khi chuyển tiền: vẫn mở được gói, và mở hai lần cùng lúc chỉ ra một kết quả.
  expect(await Promise.all([settle(first!.id), settle(first!.id)])).toEqual(["ok", "ok"]);
  expect(await plan()).toBe("full");
  expect(await settle(first!.id, false)).toBe("closed");
  expect(await order("full", 1000, "full")).toBe("owned");
  expect(await order("assisted", 2000, "full")).toBe("ok");
});

test("gói dùng chung: mở và thu hồi đổi mọi thiệp, xoá thiệp đã mua vẫn thu hồi được, cả tài khoản chỉ một đơn mở", async () => {
  const { owner, id, admin } = await publishWedding();
  const { data: second } = await admin.from("weddings").insert({ owner_id: owner.id, revision: 0 }).select("id").single().throwOnError();
  const order = (wedding: string, from: string, plan: string) => admin.rpc("create_order", { p_owner_id: owner.id, p_wedding_id: wedding, p_from_plan: from, p_plan: plan, p_amount: 1000, p_code: code() }).throwOnError().then((r) => r.data);
  const open = async () => (await admin.from("orders").select("id, plan, wedding_id").eq("owner_id", owner.id).eq("status", "pending").throwOnError()).data!;
  const plans = async () => (await admin.from("weddings").select("plan").eq("owner_id", owner.id).throwOnError()).data!.map((w) => w.plan);
  expect(await Promise.all([order(id, "free", "full"), order(second!.id, "free", "full")])).toEqual(["ok", "ok"]);
  const [only, ...rest] = await open();
  expect(rest).toEqual([]);
  // Tạo thiệp mới đúng lúc gói đang mở: thiệp nào cũng có gói.
  await Promise.all([
    admin.rpc("settle_order", { p_order_id: only!.id, p_admin_id: null, p_paid: true }).throwOnError(),
    admin.rpc("open_wedding", { p_owner_id: owner.id, p_limit: 5 }).throwOnError(),
  ]);
  expect(await plans()).toEqual(["full", "full"]);

  expect(await order(id, "full", "assisted")).toBe("ok");
  const upgrade = (await open())[0]!;
  await admin.from("orders").update({ status: "reported" }).eq("id", upgrade.id).throwOnError();
  expect(await order(second!.id, "full", "assisted")).toBe("waiting");
  await admin.rpc("settle_order", { p_order_id: upgrade.id, p_admin_id: null, p_paid: true }).throwOnError();
  await admin.from("weddings").delete().eq("id", id).throwOnError();
  expect(await plans()).toEqual(["assisted"]);
  expect((await admin.rpc("refund_order", { p_order_id: upgrade.id, p_admin_id: null })).data).toBe("ok");
  expect(await plans()).toEqual(["full"]);
  // Xoá cả tài khoản khi còn đơn đã trả: đơn ở lại để đối chiếu.
  await admin.from("weddings").insert({ owner_id: owner.id, plan: "full" }).throwOnError();
  expect((await admin.auth.admin.deleteUser(owner.id)).error).toBeNull();
  expect((await admin.from("orders").select("wedding_id, owner_id").eq("id", upgrade.id).single()).data).toEqual({ wedding_id: null, owner_id: null });
});

test("nâng từ Trọn vẹn lên Làm hộ: thu hồi đơn sau trước, đơn trước sau", async () => {
  const { owner, id, admin } = await publishWedding();
  const ids: string[] = [];
  for (const [from, to] of [["free", "full"], ["full", "assisted"]]) {
    expect((await admin.rpc("create_order", { p_owner_id: owner.id, p_wedding_id: id, p_from_plan: from, p_plan: to, p_amount: 1000, p_code: code() })).data).toBe("ok");
    const { data } = await admin.from("orders").select("id").eq("wedding_id", id).eq("status", "pending").single().throwOnError();
    await admin.rpc("settle_order", { p_order_id: data.id, p_admin_id: null, p_paid: true }).throwOnError();
    ids.push(data.id);
  }
  const refund = async (i: number) => (await admin.rpc("refund_order", { p_order_id: ids[i], p_admin_id: null })).data;
  const plan = async () => (await admin.from("weddings").select("plan").eq("id", id).single().throwOnError()).data!.plan;
  expect(await refund(0)).toBe("newer");
  expect([await refund(1), await plan()]).toEqual(["ok", "full"]);
  expect([await refund(1), await plan()]).toEqual(["ok", "full"]);
  expect([await refund(0), await plan()]).toEqual(["ok", "free"]);
});

test("Làm hộ: quản trị dựng thiệp rồi bàn giao, khách sửa được thiệp trong tài khoản của mình", async ({ page, context }) => {
  const customer = await createUser();
  const built = await publishWedding();
  const { admin: db } = built;
  await db.auth.admin.updateUserById(built.owner.id, { app_metadata: { role: "admin" } });
  const { data: empty } = await db.from("weddings").insert({ owner_id: customer.id }).select("id").single().throwOnError();
  const orderCode = code();
  await db.rpc("create_order", { p_owner_id: customer.id, p_wedding_id: empty!.id, p_from_plan: "free", p_plan: "assisted", p_amount: 379000, p_code: orderCode }).throwOnError();
  const { data: order } = await db.from("orders").select("id").eq("code", orderCode).single().throwOnError();
  await db.rpc("settle_order", { p_order_id: order.id, p_admin_id: built.owner.id, p_paid: true }).throwOnError();

  // Không bàn giao được thiệp của người khác.
  const stranger = await publishWedding();
  expect((await db.rpc("hand_over", { p_order_id: order.id, p_admin_id: built.owner.id, p_wedding_id: stranger.id })).data[0].status).toBe("not_found");

  await signIn(context, built.owner);
  await page.goto(`/quan-tri/goi?q=${orderCode}`);
  await page.getByRole("button", { name: new RegExp(orderCode) }).click();
  await dialog(page).getByRole("button", { name: "Bàn giao thiệp cho khách" }).click();
  await dialog(page).getByLabel("Thiệp bạn đã dựng").selectOption(built.id);
  await expect(dialog(page)).toContainText(customer.email);
  await dialog(page).getByRole("button", { name: "Bàn giao thiệp" }).click();
  await expect.poll(async () => (await db.from("weddings").select("id, plan").eq("owner_id", customer.id)).data).toEqual([{ id: built.id, plan: "assisted" }]);
  await expect(dialog(page).getByText("Đã mở gói")).toBeVisible();
  await expect(dialog(page).getByRole("button", { name: "Bàn giao thiệp cho khách" })).toHaveCount(0);
  expect((await db.from("orders").select("wedding_id").eq("id", order.id).single()).data!.wedding_id).toBe(built.id);
  await context.clearCookies();
  await signIn(context, customer);
  await page.goto("/nang-cap");
  await expect(page.getByRole("heading", { name: "Gói Làm hộ đang mở" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sửa thiệp" })).toBeVisible();
});

test("quản trị tặng gói từ trang đám cưới, khách có gói thì thêm được 1.000 khách", async ({ page, context }) => {
  const { owner } = await publishWedding();
  await signIn(context, await createUser({}, true));
  await page.goto(`/quan-tri/dam-cuoi?q=${encodeURIComponent(owner.email)}`);
  await page.getByRole("button", { name: /&/ }).first().click();
  await dialog(page).getByRole("button", { name: "Tặng gói Trọn vẹn" }).click();
  await dialog(page).getByRole("button", { name: "Tặng gói", exact: true }).click();
  await expect(dialog(page).getByText("Trọn vẹn", { exact: true })).toBeVisible();
  await context.clearCookies();
  await signIn(context, owner);
  await page.goto("/khach-moi");
  await expect(page.getByText("Còn thêm được 1000 khách.")).toBeVisible();
});

test("thiệp đã có nhiều ảnh hơn mức của gói vẫn cập nhật được", async ({ context, page }) => {
  const { owner, id, admin, content, slug } = await publishWedding();
  const photos = Array.from({ length: 12 }, () => ({ id: randomUUID(), key: randomUUID(), width: 480, height: 600 }));
  const image = Buffer.from("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==", "base64");
  for (const p of photos) for (const size of [480, 960, 1600]) expect((await admin.storage.from("photos").upload(`${id}/${p.key}/${size}.jpg`, image, { contentType: "image/jpeg" })).error).toBeNull();
  // Như thiệp mua gói rồi bị thu hồi, hoặc quản trị hạ số ảnh của gói.
  await admin.from("weddings").update({ content: { ...content, photos } }).eq("id", id).throwOnError();
  await signIn(context, owner);
  await page.goto("/tao-thiep");
  await expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
  await page.locator("header").getByRole("button", { name: /Xuất bản thiệp|Cập nhật thiệp/ }).click();
  await dialog(page).getByRole("button", { name: "Sửa tiếp thiệp đã xuất bản" }).click();
  await expect(dialog(page).getByText("Khách đang thấy đúng nội dung này")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toBeHidden();
  await page.getByLabel("Tên chú rể trên bìa").fill("Phúc Mới");
  await page.locator("header").getByRole("button", { name: "Cập nhật thiệp" }).click();
  await dialog(page).getByRole("button", { name: "Cập nhật thiệp" }).click();
  await expect.poll(async () => (await admin.from("weddings").select("content").eq("slug", slug).single()).data!.content, { timeout: 15_000 }).toMatchObject({ groom: { displayName: "Phúc Mới" } });
  const kept = (await admin.from("weddings").select("content").eq("id", id).single()).data!.content as { photos: unknown[] };
  expect(kept.photos).toHaveLength(12);
});
