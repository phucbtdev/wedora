import { randomUUID } from "node:crypto";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { directClient, hasLocalSupabase, needSupabase, publishWedding, signIn } from "./supabase";

// Bản Chromium rút gọn luôn báo quyền thông báo là bị chặn.
test.use({ channel: "chromium" });
test.skip(!hasLocalSupabase, needSupabase);

type Wedding = Awaited<ReturnType<typeof publishWedding>>;
const toggle = (page: Page) => page.getByRole("checkbox", { name: "Báo tin mới trên máy này" });
const devices = async (w: Wedding) => (await w.admin.from("push_subscriptions").select("endpoint").eq("user_id", w.owner.id).throwOnError()).data!.map((d) => d.endpoint);

/** Trình duyệt thử không nối được tới Google, nên chỉ phần đăng ký với Google là giả. */
async function fakeService(context: BrowserContext) {
  const endpoint = `https://fcm.googleapis.com/fcm/send/${randomUUID()}`;
  await context.grantPermissions(["notifications"]);
  await context.addInitScript((url) => {
    const KEY = "test-push-key";
    const make = (key: string) => ({ endpoint: url, options: { applicationServerKey: Uint8Array.from(atob(key.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0)).buffer }, unsubscribe: async () => { localStorage.removeItem(KEY); return true; } });
    PushManager.prototype.getSubscription = async () => { const key = localStorage.getItem(KEY); return (key && make(key)) as unknown as PushSubscription; };
    PushManager.prototype.subscribe = async (options) => { const key = String(options!.applicationServerKey); localStorage.setItem(KEY, key); return make(key) as unknown as PushSubscription; };
  }, endpoint);
  return endpoint;
}

test("bật, tắt thông báo; mở lại vẫn nhớ; đăng xuất thì máy thôi báo", async ({ page, context }) => {
  const w = await publishWedding();
  const endpoint = await fakeService(context);
  await signIn(context, w.owner);
  await page.goto("/dang-nhap");
  await expect(toggle(page)).not.toBeChecked();
  await toggle(page).click();
  await expect(page.getByText("Đang bật trên máy này")).toBeVisible();
  expect(await devices(w)).toEqual([endpoint]);
  await page.reload();
  await expect(toggle(page)).toBeChecked();
  await toggle(page).click();
  await expect(page.getByText("Có câu trả lời hoặc lời chúc mới thì máy này báo")).toBeVisible();
  expect(await devices(w)).toEqual([]);

  await toggle(page).click();
  await expect(toggle(page)).toBeChecked();
  await expect.poll(() => devices(w)).toEqual([endpoint]);
  await page.getByRole("button", { name: "Đăng xuất" }).click();
  await expect(page.getByRole("heading", { name: "Đăng nhập" })).toBeVisible();
  expect(await devices(w)).toEqual([]);
});

test("máy nhận tín hiệu thì hiện đúng số tin mới, không lộ tên khách; đăng xuất rồi thì chỉ có câu chung", async ({ page, context }) => {
  const w = await publishWedding();
  await fakeService(context);
  await signIn(context, w.owner);
  await page.goto("/dang-nhap");
  await toggle(page).click();
  await expect(toggle(page)).toBeChecked();
  for (let i = 0; i < 2; i++) await w.admin.from("rsvps").insert({ id: randomUUID(), wedding_id: w.id, guest_name: "Khách Bí Mật", side: "groom", attending: false, party_size: 0 }).throwOnError();
  await w.admin.rpc("submit_wish", { p_wedding_id: w.id, p_id: randomUUID(), p_client_hash: "x", p_author: "Khách Bí Mật", p_message: "Chúc mừng" }).throwOnError();

  const cdp = await context.newCDPSession(page);
  let registrationId = "";
  cdp.on("ServiceWorker.workerRegistrationUpdated", ({ registrations }) => { registrationId = registrations[0]?.registrationId ?? registrationId; });
  await cdp.send("ServiceWorker.enable");
  await expect.poll(() => registrationId).not.toBe("");
  const push = () => cdp.send("ServiceWorker.deliverPushMessage", { origin: new URL(page.url()).origin, registrationId, data: "" });
  const shown = () => page.evaluate(async () => (await (await navigator.serviceWorker.ready).getNotifications()).map((n) => ({ body: n.body, data: n.data })));
  await push();
  // Thay luôn thông báo "Đã bật", vì cùng một nhãn.
  await expect.poll(shown).toEqual([{ body: "Bạn có 2 câu trả lời và 1 lời chúc chưa xem.", data: { url: "/khach-moi" } }]);
  await context.clearCookies();
  await push();
  await expect.poll(shown).toEqual([{ body: "Có tin mới từ khách mời. Bấm để xem.", data: { url: "/khach-moi" } }]);
});

test("bị chặn quyền thì chỉ cách mở lại; iPhone chưa thêm vào màn hình chính thì có hướng dẫn", async ({ browser }) => {
  const w = await publishWedding();
  const open = async (options: Parameters<typeof browser.newContext>[0], script: () => void) => {
    const context = await browser.newContext(options);
    await context.addInitScript(script);
    await signIn(context, w.owner);
    const page = await context.newPage();
    await page.goto("/dang-nhap");
    return page;
  };
  const blocked = await open({}, () => Object.defineProperty(Notification, "permission", { get: () => "denied" }));
  await expect(blocked.getByText("Trình duyệt đang chặn thông báo")).toBeVisible();
  await expect(toggle(blocked)).toBeDisabled();
  const phone = await open({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", viewport: { width: 390, height: 844 } }, () => { delete (window as { Notification?: unknown }).Notification; });
  await expect(phone.getByText("Thêm vào MH chính")).toBeVisible();
  // iPhone chỉ cho thêm như ứng dụng khi trang có khai báo này.
  await expect(phone.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");
  await phone.goto(`/${w.slug}`);
  await expect(phone.locator('link[rel="manifest"]')).toHaveCount(0);
});

test("người ngoài không đọc được danh sách máy, và không nhận được số tin của ai", async ({ request }) => {
  const w = await publishWedding();
  await w.admin.from("push_subscriptions").insert({ endpoint: `https://fcm.googleapis.com/fcm/send/${randomUUID()}`, user_id: w.owner.id }).throwOnError();
  for (const client of [await directClient(), await directClient(w.owner)]) expect((await client.from("push_subscriptions").select("endpoint")).error).not.toBeNull();
  expect(await (await request.get("/api/tin-moi")).json()).toEqual({ answers: 0, wishes: 0, url: "/khach-moi" });
});
