import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { sampleWedding } from "../src/lib/sample-wedding";
import { pickTemplate } from "./templates";
import { createUser, directClient, hasLocalSupabase, needSupabase, newSlug, publishWedding, secret, signIn, url, type User } from "./supabase";

test.use({ contextOptions: { reducedMotion: "reduce" } });
test.skip(!hasLocalSupabase, needSupabase);

const db = createClient(url || "http://localhost", secret || "x");
const dialog = (page: Page) => page.getByRole("dialog");
const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
const code = () => `WEDORA${randomUUID().replace(/[^a-z0-9]/g, "").slice(0, 6).toUpperCase()}`;
const call = async (name: string, args: object) => (await db.rpc(name, args).throwOnError()).data;
const credits = async (u: User) => (await db.from("studios").select("credits").eq("owner_id", u.id).single().throwOnError()).data!.credits as number;

async function studio(count: number, name = "Studio Mây") {
  const user = await createUser();
  await call("register_studio", { p_owner_id: user.id, p_name: name, p_phone: "0900000000", p_area: "Cần Thơ", p_link: "" });
  await call("decide_studio", { p_owner_id: user.id, p_status: "approved", p_reason: "", p_admin_id: null });
  if (count) await call("grant_credits", { p_owner_id: user.id, p_credits: count, p_admin_id: null, p_code: code() });
  return user;
}
async function make(owner: User) {
  const id = (await call("open_wedding", { p_owner_id: owner.id, p_limit: null })) as string;
  const slug = newSlug();
  const result = await call("publish_with_credit", { p_owner_id: owner.id, p_wedding_id: id, p_base_revision: 0, p_slug: slug, p_template_id: "ruou-vang", p_content: { ...sampleWedding, photos: [] } });
  return { id, slug, status: result[0].status as string };
}

test("đăng ký studio, quản trị chưa duyệt rồi duyệt lại; xuất bản trừ lượt; hết lượt thì dừng", async ({ page, context, browser, baseURL }) => {
  test.setTimeout(120_000);
  const name = `Studio ${randomUUID().slice(0, 8)}`;
  await page.goto("/");
  await page.getByRole("link", { name: "Xem tài khoản studio, đại lý" }).click();
  await expect(page.getByRole("button", { name: "Tiếp tục với Google" })).toBeVisible();
  const user = await createUser();
  await signIn(context, user);
  await page.reload();
  const form = page.getByRole("form", { name: "Đăng ký studio" });
  await form.getByLabel("Tên studio hoặc đại lý").fill(name);
  await form.getByLabel("Số điện thoại").fill("12");
  await form.getByLabel("Tỉnh, thành phố").fill("Cần Thơ");
  await form.getByRole("button", { name: "Gửi đăng ký" }).click();
  await expect(form.getByRole("alert")).toContainText("10 chữ số");
  await expect(form.getByLabel("Tên studio hoặc đại lý")).toHaveValue(name);
  await noSideScroll(page);
  await form.getByLabel("Số điện thoại").fill("+84 900 000 000");
  await form.getByRole("button", { name: "Gửi đăng ký" }).click();
  await expect(page.getByRole("heading", { name: "Wedora đang xem đăng ký của bạn" })).toBeVisible();
  await expect(page.locator("main")).not.toContainText("mỗi thiệp");

  const adminContext = await browser.newContext({ baseURL, viewport: page.viewportSize(), reducedMotion: "reduce" });
  await signIn(adminContext, await createUser({}, true));
  const admin = await adminContext.newPage();
  await admin.goto("/quan-tri");
  await expect(admin.getByRole("link", { name: /studio chờ duyệt/ })).toBeVisible();
  await admin.goto(`/quan-tri/studio?q=${encodeURIComponent(name)}`);
  await noSideScroll(admin);
  await admin.locator("button[aria-haspopup]:visible", { hasText: name }).click();
  await expect(dialog(admin).getByRole("link", { name: "Gọi 0900000000" })).toBeVisible();
  await dialog(admin).getByRole("button", { name: "Chưa duyệt" }).click();
  await dialog(admin).getByLabel("Lý do").fill("Chưa gọi được số này");
  await dialog(admin).getByRole("button", { name: "Gửi lý do, chưa duyệt" }).click();
  await expect(dialog(admin).getByText("Chưa gọi được số này")).toBeVisible();
  await page.reload();
  await expect(page.locator("main")).toContainText("Lý do: Chưa gọi được số này");
  await form.getByLabel("Tên studio hoặc đại lý").fill(name);
  await form.getByLabel("Số điện thoại").fill("0900000001");
  await form.getByLabel("Tỉnh, thành phố").fill("Cần Thơ");
  await form.getByRole("button", { name: "Gửi đăng ký" }).click();
  await expect(page.getByRole("heading", { name: "Wedora đang xem đăng ký của bạn" })).toBeVisible();
  await admin.reload();
  await admin.locator("button[aria-haspopup]:visible", { hasText: name }).click();
  await dialog(admin).getByRole("button", { name: "Duyệt studio" }).click();
  await dialog(admin).getByRole("button", { name: "Duyệt studio" }).click();
  await expect(dialog(admin).getByText("Đang hoạt động")).toBeVisible();
  await dialog(admin).getByRole("button", { name: "Tặng lượt" }).click();
  await dialog(admin).getByLabel("Số lượt tặng").fill("1");
  await dialog(admin).getByRole("button", { name: "Tặng lượt" }).click();
  await expect(dialog(admin).getByText("1 lượt", { exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByText("1 lượt", { exact: true })).toBeVisible();
  await noSideScroll(page);
  await expect(page.getByLabel("Ẩn dòng Tạo bằng Wedora")).toHaveCount(0);
  await page.goto("/nang-cap");
  await expect(page.getByRole("link", { name: "Xem số lượt" })).toBeVisible();
  await page.goto("/tao-thiep");
  await expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
  await pickTemplate(page, "Rượu Vang");
  await page.locator("header").getByRole("button", { name: "Xuất bản thiệp" }).click();
  await expect(dialog(page)).toContainText("Thiệp này dùng 1 lượt. Bạn còn 1 lượt.");
  await dialog(page).getByLabel("Đường link thiệp").fill(newSlug());
  await dialog(page).getByRole("button", { name: "Xuất bản thiệp" }).click();
  await expect(dialog(page).getByText("Thiệp đã lên mạng")).toBeVisible({ timeout: 15_000 });
  expect(await credits(user)).toBe(0);

  // Sửa thiệp đã có không tốn lượt, kể cả khi đã hết.
  await page.keyboard.press("Escape");
  await page.getByLabel("Tên chú rể trên bìa").fill("Phúc Mới");
  await page.locator("header").getByRole("button", { name: "Cập nhật thiệp" }).click();
  await dialog(page).getByRole("button", { name: "Cập nhật thiệp" }).click();
  await expect.poll(async () => (await db.from("weddings").select("revision, plan").eq("owner_id", user.id).single()).data).toEqual({ revision: 2, plan: "full" });

  await page.goto("/studio");
  await page.getByText("Ẩn dòng Tạo bằng Wedora").click();
  await expect.poll(async () => (await db.from("weddings").select("hide_credit").eq("owner_id", user.id).single()).data).toEqual({ hide_credit: true });

  await page.goto("/quan-ly-thiep");
  await expect(page.locator("main")).toContainText("Còn 0 lượt tạo thiệp");
  await expect(page.getByRole("link", { name: "Mua thêm lượt" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Tạo thiệp mới" })).toHaveCount(0);
  // Bấm "Dùng mẫu" khi máy chủ chưa kịp cho biết tài khoản: vẫn là thiệp mới, không đổi mẫu thiệp của khách trước.
  await page.route("**/mau-thiep/song-hy", async (route) => { if (route.request().method() === "POST") await new Promise((r) => setTimeout(r, 1500)); await route.continue(); });
  await page.goto("/mau-thiep/song-hy");
  await page.getByRole("link", { name: "Dùng mẫu" }).first().click();
  await page.locator("header").getByRole("button", { name: "Xuất bản thiệp" }).click();
  await expect(dialog(page)).toContainText("Bạn đã dùng hết lượt tạo thiệp");
  await expect(dialog(page).getByRole("button", { name: /^(Xuất bản|Cập nhật) thiệp$/ })).toHaveCount(0);
});

test("studio gửi link, cặp đôi nhận thiệp: có quyền như gói Trọn vẹn, studio không còn thấy thiệp", async ({ page, context, browser, baseURL }) => {
  test.setTimeout(90_000);
  const owner = await studio(2);
  const { id, slug } = await make(owner);
  await db.from("guests").insert({ id: randomUUID(), wedding_id: id, code: randomUUID().replace(/[^a-z2-9]/g, "").padEnd(12, "a").slice(0, 12), name: "Cô Ba", side: "bride", max_party: 2 }).throwOnError();
  await signIn(context, owner);
  await page.goto("/quan-ly-thiep");
  await page.getByRole("region", { name: "Danh sách thiệp" }).locator("button[aria-haspopup]:visible", { hasText: "Trọng Phúc" }).click();
  const give = dialog(page).getByRole("region", { name: "Giao thiệp cho cặp đôi" });
  await give.getByRole("button", { name: "Lấy link nhận thiệp" }).click();
  const link = (await give.getByText(/\/nhan-thiep\//).textContent())!;
  await noSideScroll(page);
  // Chính studio mở link thì không mất thiệp.
  const self = await context.newPage();
  await self.goto(link);
  await self.getByRole("button", { name: "Nhận thiệp" }).click();
  await expect(self.getByRole("alert").filter({ hasText: "đang ở tài khoản của bạn" })).toBeVisible();

  const couple = await createUser();
  const coupleContext = await browser.newContext({ baseURL, viewport: page.viewportSize(), reducedMotion: "reduce" });
  const home = await coupleContext.newPage();
  await home.goto(link);
  await expect(home.locator("main")).toContainText("Studio Mây đã làm xong thiệp cưới cho hai bạn");
  await expect(home.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
  await expect(home.getByRole("button", { name: "Tiếp tục với Google" })).toBeVisible();
  await signIn(coupleContext, couple);
  await home.reload();
  await noSideScroll(home);
  await home.getByRole("button", { name: "Nhận thiệp" }).click();
  await expect(home.getByRole("heading", { name: "Thiệp Trọng Phúc & Ngọc Tiền đã là của bạn" })).toBeVisible();
  await home.getByRole("link", { name: "Mở thiệp của bạn" }).click();
  await expect(home.locator("main")).toContainText("Đã tạo 1 trên 2 thiệp của gói Trọn vẹn");
  expect((await db.from("weddings").select("owner_id, studio_id, plan, slug").eq("id", id).single()).data).toEqual({ owner_id: couple.id, studio_id: owner.id, plan: "full", slug });

  await home.goto("/khach-moi");
  await expect(home.locator("main")).toContainText("Cô Ba");

  // Link chỉ dùng một lần, và studio chỉ còn thấy số đếm.
  await home.goto(link);
  await expect(home.getByRole("heading", { name: "Link này không còn dùng được" })).toBeVisible();
  await page.goto("/quan-ly-thiep");
  await expect(page.locator("main")).not.toContainText("Trọng Phúc");
  await page.goto("/studio");
  await expect(page.locator("main")).toContainText("Bạn đã giao 1 thiệp cho cặp đôi");
});

test("lượt: xuất bản cùng lúc không trừ quá số lượt, xuất bản hỏng không mất lượt, thiệp đã giao không bị hạ gói", async () => {
  const owner = await studio(1);
  const two = await Promise.all([0, 1, 2].map(async () => (await db.from("weddings").insert({ owner_id: owner.id }).select("id").single().throwOnError()).data!.id as string));
  const publish = (id: string, slug = newSlug()) => call("publish_with_credit", { p_owner_id: owner.id, p_wedding_id: id, p_base_revision: 0, p_slug: slug, p_template_id: "song-hy", p_content: { ...sampleWedding, photos: [] } }).then((r) => r[0].status as string);
  const taken = (await publishWedding()).slug;
  expect(await publish(two[0]!, taken)).toBe("slug_taken");
  expect(await credits(owner)).toBe(1);
  expect((await Promise.all(two.map((id) => publish(id)))).sort()).toEqual(["no_credit", "no_credit", "ok"]);
  expect(await credits(owner)).toBe(0);

  // Tặng rồi dùng hết thì không thu hồi được; còn đủ thì thu hồi được và lặp lại vẫn một kết quả.
  const gifts = async () => (await db.from("orders").select("id").eq("owner_id", owner.id).eq("status", "paid").throwOnError()).data!;
  const refund = (id: string) => call("refund_order", { p_order_id: id, p_admin_id: null });
  expect(await refund((await gifts())[0]!.id)).toBe("spent");
  await call("grant_credits", { p_owner_id: owner.id, p_credits: 3, p_admin_id: null, p_code: code() });
  const last = (await db.from("orders").select("id").eq("owner_id", owner.id).eq("credits", 3).single().throwOnError()).data!.id as string;
  expect([await refund(last), await refund(last)]).toEqual(["ok", "ok"]);
  expect(await credits(owner)).toBe(0);

  // Hai người cùng bấm nhận một link: chỉ một người được.
  const made = (await db.from("weddings").select("id").eq("studio_id", owner.id).single().throwOnError()).data!.id as string;
  const claim = randomUUID().replace(/-/g, "").slice(0, 24);
  await db.from("wedding_claims").insert({ wedding_id: made, code: claim, expires_at: new Date(Date.now() - 1000).toISOString() }).throwOnError();
  const [a, b] = await Promise.all([createUser(), createUser()]);
  const take = (u: User) => call("claim_wedding", { p_owner_id: u.id, p_code: claim });
  expect(await take(a)).toBe("gone");
  await db.from("wedding_claims").update({ expires_at: new Date(Date.now() + 60_000).toISOString() }).eq("wedding_id", made).throwOnError();
  expect(await take(await studio(0))).toBe("studio");
  expect((await Promise.all([take(a), take(b)])).sort()).toEqual(["gone", "ok"]);
  const winner = (await db.from("weddings").select("owner_id").eq("id", made).single().throwOnError()).data!.owner_id as string;

  // Cặp đôi từng mua gói rồi được trả tiền: thiệp nhận từ studio vẫn giữ quyền.
  const own = (await db.from("weddings").insert({ owner_id: winner, plan: "full" }).select("id").single().throwOnError()).data!.id as string;
  const { data: paid } = await db.from("orders").insert({ code: code(), wedding_id: own, owner_id: winner, plan: "full", from_plan: "free", amount: 1000, status: "paid" }).select("id").single().throwOnError();
  expect(await refund(paid!.id)).toBe("ok");
  expect((await db.from("weddings").select("id, plan").eq("owner_id", winner).throwOnError()).data).toEqual(expect.arrayContaining([{ id: made, plan: "full" }, { id: own, plan: "free" }]));
});

test("mua lượt: một đơn mở, trả tiền thì cộng đúng một lần, SePay tự cộng; tạm dừng thì không xuất bản thêm được", async () => {
  const owner = await studio(0);
  const order = (n: number, amount = 1000) => call("create_credit_order", { p_owner_id: owner.id, p_credits: n, p_amount: amount, p_code: code() });
  expect(await Promise.all([order(10), order(10)])).toEqual(["ok", "ok"]);
  const open = async () => (await db.from("orders").select("id, code, credits").eq("owner_id", owner.id).eq("status", "pending").throwOnError()).data!;
  expect(await open()).toHaveLength(1);
  const first = (await open())[0]!;
  const settle = () => call("settle_order", { p_order_id: first.id, p_admin_id: null, p_paid: true });
  expect(await Promise.all([settle(), settle()])).toEqual(["ok", "ok"]);
  expect(await credits(owner)).toBe(10);
  // Tiền vào qua SePay khi chức năng tự mở đang tắt hoặc thiếu tiền thì chỉ báo quản trị, không cộng lượt.
  await order(30, 2000);
  const next = (await open())[0]!;
  expect(await call("receive_transfer", { p_id: randomUUID(), p_amount: 500, p_content: next.code, p_codes: [next.code] })).toBe("short");
  expect(await order(10)).toBe("waiting");
  expect(await credits(owner)).toBe(10);

  await db.from("weddings").insert({ owner_id: owner.id }).throwOnError();
  const wedding = (await db.from("weddings").select("id").eq("owner_id", owner.id).single().throwOnError()).data!.id as string;
  expect(await call("create_order", { p_owner_id: owner.id, p_wedding_id: wedding, p_from_plan: "free", p_plan: "full", p_amount: 1000, p_code: code() })).toBe("studio");
  await call("decide_studio", { p_owner_id: owner.id, p_status: "suspended", p_reason: "Vi phạm", p_admin_id: null });
  expect((await make(owner)).status).toBe("no_credit");
  expect(await order(10)).toBe("not_found");
  // Đăng ký lại không lách được việc tạm dừng.
  expect(await call("register_studio", { p_owner_id: owner.id, p_name: "Tên khác", p_phone: "0900000000", p_area: "Huế", p_link: "" })).toBe("exists");
  expect(await credits(owner)).toBe(10);
});

test("người dùng không tự duyệt, tự cộng lượt hay đọc link nhận thiệp được khi gọi thẳng cơ sở dữ liệu", async () => {
  const owner = await createUser();
  const client = await directClient(owner);
  for (const table of ["studios", "studio_packs", "wedding_claims"]) expect((await client.from(table).select("*")).error?.code).toBe("42501");
  for (const [name, args] of [
    ["decide_studio", { p_owner_id: owner.id, p_status: "approved", p_reason: "", p_admin_id: null }],
    ["grant_credits", { p_owner_id: owner.id, p_credits: 5, p_admin_id: null, p_code: code() }],
    ["claim_wedding", { p_owner_id: owner.id, p_code: "x" }],
    ["register_studio", { p_owner_id: owner.id, p_name: "x", p_phone: "x", p_area: "x", p_link: "" }],
  ] as const) expect((await client.rpc(name, args)).error?.code).toBe("42501");
});
