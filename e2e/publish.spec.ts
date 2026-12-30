import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { createUser, directClient, hasLocalSupabase, needSupabase, newSlug, secret, signIn, url } from "./supabase";

// Vào thẳng thiệp, không qua màn mở; màn đó có test riêng trong opening.spec.ts.
test.use({ contextOptions: { reducedMotion: "reduce" } });

test.skip(!hasLocalSupabase, needSupabase);

const dialog = (page: Page) => page.getByRole("dialog");
const saved = (page: Page) => expect(page.getByText("Đã lưu trên máy này")).toBeVisible();

async function openEditor(page: Page, groom?: string) {
  await page.goto("/tao-thiep");
  await saved(page);
  if (groom) await page.getByLabel("Tên chú rể trên bìa").fill(groom);
}

async function publishAs(page: Page, slug: string) {
  await page.locator("header").getByRole("button", { name: /^(Xuất bản|Cập nhật) thiệp$/ }).click();
  await dialog(page).getByLabel("Đường link thiệp").fill(slug);
  await dialog(page).getByRole("button", { name: /^(Xuất bản|Cập nhật) thiệp$/ }).click();
}
const succeeded = (page: Page) => expect(dialog(page).getByText("Thiệp đã lên mạng")).toBeInViewport({ timeout: 15_000 });

test("xuất bản có ảnh, khách không đăng nhập xem được; sửa rồi cập nhật; đổi link giữ link cũ", async ({ page, context, browser }) => {
  await signIn(context, await createUser());
  await openEditor(page, "Khương");
  const png = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 2000; c.height = 3000;
    c.getContext("2d")!.fillRect(0, 0, 2000, 3000);
    return c.toDataURL("image/png").split(",")[1]!;
  });
  await page.getByLabel("Chọn ảnh cưới").setInputFiles({ name: "a.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
  await expect(page.locator("#phan-photos img")).toHaveCount(1);
  const slug = newSlug();
  await publishAs(page, slug);
  await succeeded(page);

  const guest = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const response = await guest.goto(`/${slug}`);
  expect(response?.status()).toBe(200);
  expect(response?.request().redirectedFrom()).toBeNull();
  await expect(guest.getByRole("article")).toContainText("Khương & Ngọc Tiền");
  await expect(guest.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(guest.locator('meta[property="og:title"]')).toHaveAttribute("content", "Thiệp cưới Khương & Ngọc Tiền");
  const share = await guest.request.get((await guest.locator('meta[property="og:image"]').getAttribute("content"))!);
  expect([share.status(), share.headers()["content-type"]]).toEqual([200, "image/jpeg"]);
  const photo = guest.getByRole("img", { name: "Ảnh cưới 1" });
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);

  await dialog(page).getByRole("button", { name: "Đóng" }).click();
  await page.getByLabel("Tên chú rể trên bìa").fill("Khương Mới");
  await expect(page.getByText("khách chưa thấy thay đổi mới")).toBeVisible();
  await guest.reload();
  await expect(guest.getByRole("article")).not.toContainText("Khương Mới");
  const renamed = newSlug();
  await publishAs(page, renamed);
  await succeeded(page);
  for (const s of [slug, renamed]) {
    expect((await guest.goto(`/${s}`))?.status()).toBe(200);
    await expect(guest.getByRole("article")).toContainText("Khương Mới");
  }

  await dialog(page).getByRole("button", { name: "Tạm ẩn thiệp" }).click();
  await expect(dialog(page).getByText("Thiệp đang tạm ẩn")).toBeVisible();
  await guest.reload();
  await expect(guest.getByRole("heading", { name: "Thiệp đang tạm ẩn" })).toBeVisible();
  await expect(guest.locator("body")).not.toContainText("Khương");
});

test("nút xuất bản nằm sẵn trong tầm nhìn; xuất bản xong thì việc chính là gửi link", async ({ page, context }) => {
  await signIn(context, await createUser());
  await page.goto("/tao-thiep");
  await expect(page.getByText("Đã lưu trên máy này")).toBeVisible();
  await page.locator("header").getByRole("button", { name: "Xuất bản thiệp" }).click();
  const publish = dialog(page).getByRole("button", { name: "Xuất bản thiệp" });
  await expect(publish).toBeInViewport({ ratio: 1 });
  await expect(dialog(page)).toContainText("Chưa ai xem được");
  // Còn nội dung mẫu thì vẫn phải nhắc, dù danh sách đang gập.
  await expect(dialog(page).getByText("chỗ nên xem lại")).toBeInViewport();
  await dialog(page).getByLabel("Đường link thiệp").fill(newSlug());
  await publish.click();
  await succeeded(page);
  await expect(dialog(page).getByText("Link gửi cho khách")).toBeInViewport();
  await dialog(page).getByRole("button", { name: "Tạm ẩn thiệp" }).click();
  await expect(dialog(page)).toContainText("Đang tạm ẩn");
  expect(await dialog(page).evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
});

test("link đã có người dùng thì không chiếm được", async ({ page, context, browser }) => {
  const slug = newSlug();
  await signIn(context, await createUser());
  await openEditor(page, "Cặp Một");
  await publishAs(page, slug);
  await succeeded(page);
  const other = await browser.newContext();
  await signIn(other, await createUser());
  const page2 = await other.newPage();
  await openEditor(page2, "Cặp Hai");
  await publishAs(page2, slug);
  await expect(dialog(page2).getByRole("alert")).toContainText("Cặp đôi khác đã dùng đường link này");
  await page.goto(`/${slug}`);
  await expect(page.getByRole("article")).toContainText("Cặp Một");
});

test("sửa từ máy khác không ghi đè khi chưa hỏi", async ({ page, context, browser }) => {
  const user = await createUser();
  const slug = newSlug();
  await signIn(context, user);
  await openEditor(page, "Bản Một");
  await publishAs(page, slug);
  await succeeded(page);

  const other = await browser.newContext();
  await signIn(other, user);
  const page2 = await other.newPage();
  await openEditor(page2);
  await page2.getByRole("button", { name: "Xuất bản thiệp" }).click();
  await dialog(page2).getByRole("button", { name: "Sửa tiếp thiệp đã xuất bản" }).click();
  await expect(page2.getByLabel("Tên chú rể trên bìa")).toHaveValue("Bản Một");
  await dialog(page2).getByRole("button", { name: "Đóng" }).click();
  await page2.getByLabel("Tên chú rể trên bìa").fill("Bản Hai");
  await publishAs(page2, slug);
  await succeeded(page2);

  // Máy thứ nhất vẫn mở hộp thoại với bản cũ.
  await dialog(page).getByRole("button", { name: "Cập nhật thiệp" }).click();
  await expect(dialog(page).getByText("bản mới nhất")).toBeVisible();
  await page.goto(`/${slug}`);
  await expect(page.getByRole("article")).toContainText("Bản Hai");
});

test("mẫu trả phí và thiệp thiếu tên chưa xuất bản được", async ({ page, context }) => {
  await signIn(context, await createUser());
  await openEditor(page);
  await page.locator("label", { hasText: "Rượu Vang" }).click();
  await page.getByRole("button", { name: "Xuất bản thiệp" }).click();
  await expect(dialog(page)).toContainText("thuộc gói trả phí");
  await dialog(page).getByRole("button", { name: "Đóng" }).click();
  await page.locator("label", { hasText: "Song Hỷ" }).click();
  await page.getByLabel("Tên chú rể trên bìa").fill(" ");
  await page.locator("header").getByRole("button", { name: "Xuất bản thiệp" }).click();
  await expect(dialog(page).getByRole("button", { name: "Xuất bản thiệp" })).toBeDisabled();
});

test("chưa đăng nhập thì được đưa sang Google, bản nháp còn nguyên", async ({ page }) => {
  await openEditor(page, "Tên Của Tôi");
  // Dừng ngay trước Google: kiểm tra đúng yêu cầu Wedora gửi đi, không cần mạng ngoài.
  await page.route(/\/auth\/v1\/authorize/, (route) => route.fulfill({ body: "Google" }));
  await page.getByRole("button", { name: "Xuất bản thiệp" }).click();
  await dialog(page).getByRole("button", { name: "Tiếp tục với Google" }).click();
  await page.waitForURL(/\/auth\/v1\/authorize/);
  const sent = new URL(page.url()).searchParams;
  expect([sent.get("provider"), sent.get("redirect_to"), sent.get("code_challenge_method")]).toEqual(["google", "http://localhost:3100/auth/callback", "s256"]);
  await page.goto("/auth/callback?code=sai&next=https://example.com");
  await expect(page).toHaveURL("http://localhost:3100/dang-nhap?loi=1&tiep=%2Ftao-thiep%3Fxuat-ban%3D1");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Chưa đăng nhập được");
  await openEditor(page);
  await expect(page.getByLabel("Tên chú rể trên bìa")).toHaveValue("Tên Của Tôi");
});

test("gọi thẳng cơ sở dữ liệu không đọc hay ghi được dữ liệu người khác", async () => {
  const [owner, stranger] = await Promise.all([createUser(), createUser()]);
  const admin = createClient(url, secret);
  const { data: wedding, error } = await admin.from("weddings").insert({ owner_id: owner.id }).select("id").single();
  if (error) throw error;
  const [anon, mine, theirs] = await Promise.all([directClient(), directClient(owner), directClient(stranger)]);

  expect((await mine.from("weddings").select("id")).data).toEqual([{ id: wedding.id }]);
  expect((await theirs.from("weddings").select("id")).data).toEqual([]);
  expect((await anon.from("weddings").select("id")).error).not.toBeNull();
  expect((await anon.from("wedding_slugs").select("slug")).error).not.toBeNull();
  // Kể cả chủ thiệp cũng phải đi qua máy chủ, để không lách được kiểm tra gói trả phí.
  expect((await mine.from("weddings").update({ template_id: "ruou-vang" }).eq("id", wedding.id)).error).not.toBeNull();
  expect((await mine.from("wedding_slugs").insert({ slug: newSlug(), wedding_id: wedding.id })).error).not.toBeNull();
  const call = { p_owner_id: owner.id, p_base_revision: 0, p_slug: newSlug(), p_template_id: "ruou-vang", p_content: {} };
  for (const client of [anon, mine, theirs]) {
    expect((await client.rpc("publish_invitation", call)).error).not.toBeNull();
    expect((await client.rpc("open_wedding", { p_owner_id: owner.id, p_unlimited: true })).error).not.toBeNull();
    expect((await client.storage.from("photos").upload(`${wedding.id}/x/480.jpg`, new Blob(["x"], { type: "image/jpeg" }))).error).not.toBeNull();
    expect((await client.storage.from("photos").list(wedding.id)).data ?? []).toEqual([]);
  }
});

test("đường link không có thiệp trả về 404", async ({ request }) => {
  for (const path of ["/khong-co-thiep-nay", "/robots", "/CÓ-DẤU"]) expect((await request.get(path)).status(), path).toBe(404);
});

/** Màu hai bên của ảnh mà Zalo, Messenger tải về khi nhận link. */
async function sharedImage(guest: Page) {
  const url = (await guest.locator('meta[property="og:image"]').getAttribute("content"))!;
  const response = await guest.request.get(url);
  expect(response.status()).toBe(200);
  const base64 = (await response.body()).toString("base64");
  const colors = await guest.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/jpeg;base64,${data}`;
    await image.decode();
    const c = document.createElement("canvas");
    c.width = image.width; c.height = image.height;
    const g = c.getContext("2d")!;
    g.drawImage(image, 0, 0);
    return { size: [c.width, c.height], left: [...g.getImageData(20, 20, 1, 1).data.slice(0, 3)], right: [...g.getImageData(1180, 20, 1, 1).data.slice(0, 3)] };
  }, base64);
  expect(colors.size).toEqual([1200, 630]);
  // JPEG làm màu lệch vài đơn vị.
  const known = [[0, 0, 255], [165, 22, 29]];
  const near = (rgb: number[]) => known.find((k) => k.every((v, i) => Math.abs(v - rgb[i]!) <= 6)) ?? rgb;
  return { url, left: near(colors.left), right: near(colors.right) };
}

test("ảnh bìa: khách thấy ảnh thật, cập nhật lần nữa không mất, bỏ ảnh thì về tranh", async ({ page, context, browser }) => {
  await signIn(context, await createUser());
  await openEditor(page, "Khương");
  const png = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 1200; c.height = 1800;
    const g = c.getContext("2d")!;
    g.fillStyle = "#0000ff";
    g.fillRect(0, 0, 1200, 1800);
    return c.toDataURL("image/png").split(",")[1]!;
  });
  await page.locator("#phan-cover").getByLabel("Chọn ảnh bìa").setInputFiles({ name: "bia.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
  await expect(page.locator("#phan-cover").getByText("Ảnh của bạn")).toBeVisible();
  const slug = newSlug();
  await publishAs(page, slug);
  await succeeded(page);

  const guest = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const cover = guest.getByRole("img", { name: "Ảnh cưới của Khương và Ngọc Tiền" });
  const loaded = () => expect.poll(() => cover.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await guest.goto(`/${slug}`);
  await loaded();
  await expect(cover).toHaveAttribute("loading", "eager");
  await expect(cover).toHaveAttribute("srcset", /320w.*640w/);
  const first = await sharedImage(guest);
  expect(first.left, "nửa trái là ảnh cưới").toEqual([0, 0, 255]);
  expect(first.right, "nửa phải là màu của mẫu").toEqual([165, 22, 29]);

  // Cập nhật lần hai không được dọn mất ảnh bìa đang dùng.
  await dialog(page).getByRole("button", { name: "Đóng" }).click();
  await page.getByLabel("Tên cô dâu trên bìa").fill("Ngọc Tiền ");
  await publishAs(page, slug);
  await succeeded(page);
  await guest.reload();
  await loaded();
  expect((await sharedImage(guest)).url, "địa chỉ mới để Zalo không giữ ảnh cũ").not.toBe(first.url);

  await dialog(page).getByRole("button", { name: "Đóng" }).click();
  await page.locator("#phan-cover summary").click();
  await page.getByRole("button", { name: "Bỏ ảnh" }).click();
  await publishAs(page, slug);
  await succeeded(page);
  await guest.reload();
  await expect(guest.getByRole("article")).toContainText("Khương");
  await expect(cover).toHaveCount(0);
  expect((await sharedImage(guest)).left).toEqual([165, 22, 29]);

  await dialog(page).getByRole("button", { name: "Tạm ẩn thiệp" }).click();
  await expect(dialog(page).getByText("Thiệp đang tạm ẩn")).toBeVisible();
  expect((await guest.request.get(first.url)).status(), "ẩn thiệp thì ảnh chia sẻ cũng ẩn").toBe(404);
});

test("mở bản đã xuất bản trên máy khác: báo trước ảnh sẽ mất, hoàn tác được và cập nhật có ảnh", async ({ page, context, browser }) => {
  const user = await createUser();
  await signIn(context, user);
  await openEditor(page, "Bản Đầu");
  const slug = newSlug();
  await publishAs(page, slug);
  await succeeded(page);

  const other = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await signIn(other, user);
  const page2 = await other.newPage();
  await openEditor(page2);
  const png = await page2.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 600; c.height = 900;
    c.getContext("2d")!.fillRect(0, 0, 600, 900);
    return c.toDataURL("image/png").split(",")[1]!;
  });
  await page2.locator("#phan-cover").getByLabel("Chọn ảnh bìa").setInputFiles({ name: "bia.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
  const mine = page2.locator("#phan-cover").getByText("Ảnh của bạn");
  await expect(mine).toBeVisible();
  await page2.locator("header").getByRole("button", { name: "Xuất bản thiệp" }).click();
  await expect(dialog(page2)).toContainText("ảnh bìa bạn đã chọn");
  await dialog(page2).getByRole("button", { name: "Sửa tiếp thiệp đã xuất bản" }).click();
  await expect(dialog(page2)).toBeHidden();
  await expect(page2.getByLabel("Tên chú rể trên bìa")).toHaveValue("Bản Đầu");
  await expect(mine).toHaveCount(0);

  await page2.getByRole("button", { name: "Hoàn tác" }).click();
  await expect(mine).toBeVisible();
  await publishAs(page2, slug);
  await succeeded(page2);
  await page.goto(`/${slug}`);
  await expect(page.locator("img[alt^='Ảnh cưới của']")).toBeVisible();
});

test("ảnh mẫu còn trong album vẫn xuất bản được, có lời nhắc, khách tải được", async ({ page, context, browser }) => {
  await signIn(context, await createUser());
  await openEditor(page, "Khương");
  const slug = newSlug();
  await page.locator("header").getByRole("button", { name: "Xuất bản thiệp" }).click();
  await dialog(page).getByText("chỗ nên xem lại").click();
  await expect(dialog(page).getByText("Album vẫn còn ảnh mẫu")).toBeVisible();
  await dialog(page).getByRole("button", { name: "Đóng" }).click();
  await publishAs(page, slug);
  await succeeded(page);
  const guest = await (await browser.newContext()).newPage();
  await guest.goto(`/${slug}`);
  const photos = guest.getByRole("img", { name: /^Ảnh cưới \d/ });
  await expect(photos).toHaveCount(3);
  for (const photo of await photos.all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((i: HTMLImageElement) => [i.naturalWidth > 0, /\.jpg/.test(i.currentSrc)])).toEqual([true, true]);
  }
});

test("sao chép link thiệp ở trang sửa, menu tài khoản và trang khách mời; tạm ẩn thì không còn", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await signIn(context, await createUser());
  await openEditor(page, "Khương");
  const menu = page.getByRole("button", { name: "Tài khoản" });
  const copyLink = page.getByRole("button", { name: "Sao chép link", exact: true });
  const copyInMenu = page.getByRole("button", { name: "Sao chép link thiệp" });
  await menu.click();
  await expect(copyInMenu).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(copyLink).toHaveCount(0);

  const slug = newSlug();
  await publishAs(page, slug);
  await succeeded(page);
  await dialog(page).getByRole("button", { name: "Đóng" }).click();
  await expect(dialog(page)).toHaveCount(0);
  const link = `http://localhost:3100/${slug}`;
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  const clear = () => page.evaluate(() => navigator.clipboard.writeText(""));

  await copyLink.click();
  await expect(page.getByRole("button", { name: "Đã sao chép" })).toBeVisible();
  expect(await clipboard()).toBe(link);

  await clear();
  await menu.click();
  await copyInMenu.click();
  await expect(page.getByRole("button", { name: "Đã sao chép link" })).toBeVisible();
  expect(await clipboard()).toBe(link);

  await clear();
  await page.goto("/khach-moi");
  await page.getByRole("button", { name: "Việc khác" }).click();
  await copyInMenu.click();
  await expect(page.getByRole("button", { name: "Đã sao chép link" })).toBeVisible();
  expect(await clipboard()).toBe(link);
  await page.keyboard.press("Escape");

  // Trình duyệt trong ứng dụng chat có thể chặn sao chép.
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("chặn")); });
  await page.getByRole("button", { name: "Việc khác" }).click();
  await copyInMenu.click();
  await expect(page.getByRole("alert").filter({ hasText: "nhấn giữ link này" })).toContainText(link);

  await page.goto("/tao-thiep");
  await saved(page);
  await page.locator("header").getByRole("button", { name: "Cập nhật thiệp" }).click();
  await dialog(page).getByRole("button", { name: "Tạm ẩn thiệp" }).click();
  await expect(dialog(page).getByText("Thiệp đang tạm ẩn")).toBeVisible();
  await expect(copyLink).toHaveCount(0);
});

test("gửi link mở bảng chia sẻ của máy; tự đóng thì không báo lỗi; máy không có thì ẩn nút", async ({ page, context }) => {
  await signIn(context, await createUser());
  await openEditor(page, "Khương");
  const slug = newSlug();
  await publishAs(page, slug);
  await succeeded(page);
  const send = page.getByRole("button", { name: "Gửi link" });
  const setShare = (error: string | null) => page.addInitScript((name) => {
    const w = window as unknown as { shared: unknown[] };
    w.shared = [];
    navigator.share = async (data) => { w.shared.push(data); if (name) throw new DOMException("", name); };
  }, error);
  const alert = page.getByRole("alert").filter({ hasText: "Chưa mở được bảng chia sẻ" });

  await page.addInitScript(() => Object.defineProperty(navigator, "share", { value: undefined, configurable: true, writable: true }));
  await page.reload();
  await expect(page.getByRole("button", { name: "Sao chép link", exact: true })).toBeVisible();
  await expect(send).toHaveCount(0);

  await setShare("AbortError");
  await page.reload();
  await send.click();
  expect(await page.evaluate(() => (window as unknown as { shared: unknown[] }).shared)).toEqual([{ url: `http://localhost:3100/${slug}` }]);
  await expect(alert).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  await setShare("NotAllowedError");
  await page.reload();
  await send.click();
  await expect(alert).toBeVisible();
});

test("ảnh QR mừng cưới: khách bấm mới thấy, cập nhật lần nữa không mất, xoá thì phần này ẩn", async ({ page, context, browser }) => {
  await signIn(context, await createUser());
  await openEditor(page, "Khương");
  const png = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 900; c.height = 1800;
    c.getContext("2d")!.fillRect(0, 0, 900, 1800);
    return c.toDataURL("image/png").split(",")[1]!;
  });
  const gifts = page.locator("#phan-gifts");
  await gifts.locator("summary").click();
  await gifts.getByLabel("Chọn ảnh QR mới").setInputFiles({ name: "qr.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
  await expect(gifts.getByRole("img", { name: "Ảnh QR đã chọn" })).toBeVisible();
  await expect(gifts.locator("summary")).toContainText("1 tài khoản");
  const slug = newSlug();
  await publishAs(page, slug);
  await succeeded(page);

  const guest = await (await browser.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: "reduce" })).newPage();
  const qr = guest.getByRole("img", { name: "Mã QR chuyển khoản" });
  const check = async () => {
    await guest.goto(`/${slug}`);
    await expect(qr).toBeHidden();
    // Màn mở thiệp che trang cho đến khi khách bấm.
    const open = guest.getByRole("button", { name: "Mở thiệp" });
    if (await open.isVisible()) await open.click();
    await guest.getByText("Xem mã QR mừng cưới").click();
    await qr.scrollIntoViewIfNeeded();
    await expect.poll(() => qr.evaluate((i: HTMLImageElement) => i.naturalHeight), "ảnh cỡ lớn để quét được").toBe(1600);
    expect(await guest.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  };
  await check();
  await expect(guest.getByRole("button", { name: /Sao chép/ }), "không có số tài khoản thì không có nút sao chép").toHaveCount(0);

  await dialog(page).getByRole("button", { name: "Đóng" }).click();
  await page.getByLabel("Tên cô dâu trên bìa").fill("Ngọc Tiền ");
  await publishAs(page, slug);
  await succeeded(page);
  await check();

  await dialog(page).getByRole("button", { name: "Đóng" }).click();
  await gifts.getByRole("button", { name: "Xoá tài khoản này" }).click();
  await publishAs(page, slug);
  await succeeded(page);
  await guest.goto(`/${slug}`);
  await expect(guest.getByText("Mừng cưới", { exact: true })).toHaveCount(0);
});
