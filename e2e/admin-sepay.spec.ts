import { createHmac, randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, request as newRequest, test, type Page } from "@playwright/test";
import { createUser, directClient, hasLocalSupabase, needSupabase, publishWedding, secret, signIn, url } from "./supabase";

// Bật tự xác nhận tiền là đổi cả website, nên file này chạy sau mọi test khác (xem playwright.config.ts).
test.describe.configure({ mode: "serial" });
test.skip(!hasLocalSupabase, needSupabase);

const key = `khoa-thu-${randomUUID()}`;
const code = () => `WEDORA${randomUUID().replace(/[^a-z0-9]/g, "").slice(0, 6).toUpperCase()}`;
const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

async function send(body: Record<string, unknown>, { signWith = key, form = false }: { signWith?: string; form?: boolean } = {}) {
  const fields = { gateway: "Vietcombank", transactionDate: "2027-01-02 10:00:00", accountNumber: "0000111222", code: null, subAccount: null, accumulated: 0, referenceCode: "FT1", description: "", transferType: "in", ...body };
  const data = form ? new URLSearchParams(Object.entries(fields).map(([k, v]) => [k, String(v ?? "")])).toString() : JSON.stringify(fields);
  const at = String(Math.floor(Date.now() / 1000));
  const api = await newRequest.newContext({ baseURL: "http://localhost:3100" });
  const answer = await api.post("/api/sepay", { data: Buffer.from(data), headers: { "content-type": form ? "application/x-www-form-urlencoded" : "application/json", "x-sepay-timestamp": at, "x-sepay-signature": `sha256=${createHmac("sha256", signWith).update(`${at}.${data}`).digest("hex")}` } });
  return answer.status();
}
const newId = () => Math.floor(Math.random() * 1e12);

async function makeOrder(amount: number, plan = "full") {
  const wedding = await publishWedding();
  const orderCode = code();
  expect((await wedding.admin.rpc("create_order", { p_owner_id: wedding.owner.id, p_wedding_id: wedding.id, p_from_plan: "free", p_plan: plan, p_amount: amount, p_code: orderCode })).data).toBe("ok");
  const state = async () => {
    const { data } = await wedding.admin.from("orders").select("status, weddings(plan)").eq("code", orderCode).single().throwOnError();
    return [data.status, (data.weddings as unknown as { plan: string } | null)?.plan];
  };
  return { ...wedding, code: orderCode, state };
}

test.afterAll(async () => {
  if (hasLocalSupabase) await createClient(url, secret).from("sepay_settings").delete().eq("only_row", true).throwOnError();
});

test("quản trị lưu khoá, bật tự mở gói; khách chuyển đủ tiền thì trang tự đổi, không cần bấm gì", async ({ page, context, browser, baseURL }) => {
  test.setTimeout(90_000);
  await createClient(url, secret).from("sepay_settings").delete().eq("only_row", true).throwOnError();
  expect(await send({ id: newId(), transferAmount: 1000, content: "x" })).toBe(503);
  await signIn(context, await createUser({}, true));
  await page.goto("/quan-tri/goi/nhan-tien");
  const toggle = page.getByRole("checkbox", { name: "Tự mở gói khi tiền vào" });
  await expect(toggle).toBeDisabled();
  await expect(page.getByText(`${baseURL}/api/sepay`)).toBeVisible();
  await noSideScroll(page);
  await page.getByLabel("Khoá bí mật của SePay").fill("ngan");
  await page.getByRole("button", { name: "Lưu khoá" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "ít nhất 16 ký tự" })).toBeVisible();
  await page.getByLabel("Khoá bí mật của SePay").fill(key);
  await page.getByRole("button", { name: "Lưu khoá" }).click();
  await expect(page.getByText(`••••${key.slice(-4)}`)).toBeVisible();
  await expect(page.getByText("Chưa nhận được tin nào từ SePay")).toBeVisible();

  // Đang tắt: tiền vào chỉ ghi lại và đưa đơn lên mục Chờ kiểm tra.
  const first = await makeOrder(41_000);
  expect(await send({ id: newId(), transferAmount: 41_000, content: first.code })).toBe(200);
  expect(await first.state()).toEqual(["reported", "free"]);
  await page.reload();
  await expect(page.getByText(/^Đã kết nối, tin gần nhất/)).toBeVisible();
  const review = page.getByRole("list", { name: "Khoản tiền cần bạn xem" });
  await expect(review.getByRole("listitem").filter({ hasText: first.code })).toContainText("đang tắt tự mở gói");
  // Khoá không bao giờ được gửi lại ra trình duyệt.
  expect(await page.content()).not.toContain(key);

  await toggle.click();
  await expect(page.getByText("gói tự mở. Các khoản khác")).toBeVisible();
  await noSideScroll(page);
  await page.reload();
  await expect(toggle).toBeChecked();

  const customer = await browser.newContext({ baseURL, viewport: { width: 360, height: 740 } });
  const user = await createUser();
  await signIn(customer, user);
  const buyer = await customer.newPage();
  await buyer.goto("/nang-cap");
  await buyer.getByRole("button", { name: "Đăng ký và xem cách chuyển tiền" }).click();
  const orderCode = (await buyer.getByText(/^WEDORA[A-Z0-9]{6}$/).first().textContent())!;
  const { data } = await createClient(url, secret).from("orders").select("amount").eq("code", orderCode).single().throwOnError();
  expect(await send({ id: newId(), transferAmount: data.amount, content: `MBVCB.9.${orderCode.toLowerCase().replace("wedora", "wedora ")} CT tu 001` })).toBe(200);
  await expect(buyer.getByRole("heading", { name: /^Gói .+ đang mở$/ })).toBeVisible({ timeout: 15_000 });

  await page.goto(`/quan-tri/goi?q=${orderCode}`);
  await page.getByRole("button", { name: new RegExp(orderCode) }).click();
  await expect(page.getByRole("dialog").getByText("Tự mở qua SePay")).toBeVisible();
});

test("sai chữ ký thì không mở gói; gửi lại nhiều lần cùng lúc vẫn một kết quả; không rõ hoặc thiếu tiền thì chờ quản trị", async ({ page, context }) => {
  const db = createClient(url, secret);
  const order = await makeOrder(42_000);
  const paid = { id: newId(), transferAmount: 42_000, content: order.code };
  expect(await send(paid, { signWith: "khoa-cua-nguoi-khac" })).toBe(401);
  expect(await order.state()).toEqual(["pending", "free"]);
  expect(await send({ ...paid, id: newId(), transferType: "out" })).toBe(200);
  expect(await order.state()).toEqual(["pending", "free"]);
  expect(await Promise.all([send(paid), send(paid), send(paid)])).toEqual([200, 200, 200]);
  expect(await order.state()).toEqual(["paid", "full"]);
  const results = async (...ids: number[]) => (await db.from("bank_transfers").select("id, result").in("id", ids.map(String)).throwOnError()).data!.sort((a, b) => ids.indexOf(Number(a.id)) - ids.indexOf(Number(b.id))).map((t) => t.result);
  expect(await results(paid.id)).toEqual(["opened"]);

  // Chuyển lần hai, thiếu tiền, dư tiền, huỷ nhầm sau khi chuyển, không có mã.
  const [again, low, high, late, strange, lunch] = [newId(), newId(), newId(), newId(), newId(), newId()];
  const [short, over, cancelled] = [await makeOrder(43_000), await makeOrder(44_000), await makeOrder(45_000)];
  await db.from("orders").update({ status: "cancelled" }).eq("code", cancelled.code).throwOnError();
  await send({ id: again, transferAmount: 42_000, content: order.code });
  await send({ id: low, transferAmount: 42_500, content: short.code });
  await send({ id: high, transferAmount: 50_000, content: over.code });
  await send({ id: late, transferAmount: 45_000, content: cancelled.code });
  await send({ id: strange, transferAmount: 43_000, content: "chuyen tien" });
  await send({ id: lunch, transferAmount: 31_337, content: "tien an trua" });
  expect(await results(again, low, high, late, strange, lunch)).toEqual(["closed", "short", "over", "opened", "unmatched"]);
  expect([await short.state(), await over.state(), await cancelled.state()]).toEqual([["reported", "free"], ["paid", "full"], ["paid", "full"]]);

  // Gói đã đổi từ lúc đăng ký thì giá không còn đúng, không tự mở.
  const changed = await makeOrder(46_000, "assisted");
  await db.from("weddings").update({ plan: "full" }).eq("id", changed.id).throwOnError();
  const wrong = newId();
  await send({ id: wrong, transferAmount: 46_000, content: changed.code });
  expect([await results(wrong), await changed.state()]).toEqual([["closed"], ["pending", "full"]]);
  // Nội dung lạ không làm hỏng webhook.
  expect(await send({ id: null, transferAmount: 1 })).toBe(400);
  // Tin SePay gửi thử, và webhook chọn kiểu gửi dạng form.
  expect(await send({ id: 0, transferAmount: 10_000, content: "gui thu" })).toBe(200);
  const viaForm = await makeOrder(47_000);
  expect(await send({ id: newId(), transferAmount: 47_000, content: viaForm.code }, { form: true })).toBe(200);
  expect(await viaForm.state()).toEqual(["paid", "full"]);

  await signIn(context, await createUser({}, true));
  await page.goto("/quan-tri");
  await page.getByRole("link", { name: /khoản tiền vào cần bạn xem/ }).click();
  const row = page.getByRole("list", { name: "Khoản tiền cần bạn xem" }).getByRole("listitem").filter({ hasText: over.code });
  await expect(row).toContainText("dư 6.000đ");
  await noSideScroll(page);
  await row.getByRole("button", { name: "Đã xử lý" }).click();
  await expect(row).toHaveCount(0);
  await expect(page.getByRole("list", { name: "Khoản tiền đã xong" })).toContainText(over.code);

  // Mở gói bằng tay cho khoản thiếu tiền thì lời nhắc tự hết.
  const { data: o } = await db.from("orders").select("id").eq("code", short.code).single().throwOnError();
  await page.goto(`/quan-tri/goi?q=${short.code}`);
  await page.getByRole("button", { name: new RegExp(short.code) }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Đã nhận tiền, mở gói" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Đã nhận tiền, mở gói" }).click();
  await expect(page.getByRole("dialog").getByText("Đã mở gói")).toBeVisible();
  expect((await db.from("bank_transfers").select("reviewed_at").eq("order_id", o.id).single().throwOnError()).data.reviewed_at).not.toBeNull();
});

test("người dùng không đọc được khoá, không tự báo tiền vào được", async () => {
  const { owner } = await publishWedding();
  const direct = await directClient(owner);
  for (const table of ["sepay_settings", "bank_transfers"]) expect((await direct.from(table).select("*")).error, table).not.toBeNull();
  expect((await direct.rpc("receive_transfer", { p_id: "x", p_amount: 1, p_content: "", p_codes: [] })).error).not.toBeNull();
});
