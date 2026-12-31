import { describe, expect, it, vi } from "vitest";
import { billingSettingsSchema, orderFiltersSchema, ordersHref } from "@/features/admin/order-filters";
import { banks } from "@/features/billing/banks";
import { amountFor, defaultOffers, formatMoney, mergeOffers, overFree, planFromSlug, planHref, planIds, plans } from "@/lib/plans";
import { MAX_PHOTOS } from "@/lib/wedding-view";

vi.mock("server-only", () => ({}));

describe("gói", () => {
  it("giá mặc định là 179.000đ và 379.000đ; đã mua Trọn vẹn thì lên Làm hộ chỉ trả phần chênh", () => {
    expect(defaultOffers.map((o) => formatMoney(o.price))).toEqual(["179.000đ", "379.000đ"]);
    expect(amountFor(defaultOffers, "free", "full")).toBe(179_000);
    expect(amountFor(defaultOffers, "free", "assisted")).toBe(379_000);
    expect(amountFor(defaultOffers, "full", "assisted")).toBe(200_000);
  });
  it("không bán gói đang có, gói thấp hơn, gói đang ngừng, hay khi chênh lệch không dương", () => {
    expect([amountFor(defaultOffers, "full", "full"), amountFor(defaultOffers, "assisted", "full")]).toEqual([null, null]);
    const offers = mergeOffers([{ plan_id: "full", price: 500_000, is_open: false }]);
    expect(offers).toEqual([{ id: "full", price: 500_000, open: false }, defaultOffers[1]]);
    expect(amountFor(offers, "free", "full")).toBeNull();
    expect(amountFor(offers, "full", "assisted")).toBeNull();
    expect(amountFor(offers, "free", "assisted")).toBe(379_000);
  });
  it("mẫu trả phí và ảnh thứ 11 mới cần gói", () => {
    const base = { templateFree: true, templateName: "Song Hỷ", photos: 10 };
    expect(overFree(base)).toEqual([]);
    expect(overFree({ ...base, photos: 11 })).toEqual(["11 ảnh cưới"]);
    expect(overFree({ templateFree: false, templateName: "Rượu Vang", photos: 12 })).toEqual(["mẫu Rượu Vang", "12 ảnh cưới"]);
  });
  it("trình sửa nhận đúng mức ảnh của gói cao nhất", () => expect(Math.max(...planIds.map((p) => plans[p].photos))).toBe(MAX_PHOTOS));
  it("đọc gói từ URL", () => {
    expect([planHref("full"), planHref("assisted", "a"), planHref()]).toEqual(["/nang-cap?goi=tron-ven", "/nang-cap?goi=lam-ho&thiep=a", "/nang-cap"]);
    expect([planFromSlug("lam-ho"), planFromSlug("free"), planFromSlug(["tron-ven"])]).toEqual(["assisted", undefined, undefined]);
  });
});

describe("mã VietQR", () => {
  it("đúng chuẩn", async () => {
    const { crc16, vietQrText } = await import("@/features/billing/vietqr");
    expect(crc16("123456789")).toBe("29B1");
    // Ví dụ trong tài liệu của NAPAS.
    expect(crc16("00020101021238570010A00000072701270006970403011300110123456780208QRIBFTTA530370454061800005802VN62340107NPS68690819thanh toan don hang6304")).toBe("2E2E");
    const text = vietQrText({ bin: "970403", account: "0011012345678", amount: 180_000, content: "WEDORAABC234" });
    expect(text.startsWith("00020101021238570010A00000072701270006970403011300110123456780208QRIBFTTA530370454061800005802VN62160812WEDORAABC2346304")).toBe(true);
    expect(text.slice(-4)).toBe(crc16(text.slice(0, -4)));
  });
  it("mã ngân hàng đều có 6 số", () => expect(Object.keys(banks).every((b) => /^\d{6}$/.test(b))).toBe(true));
});

describe("quản trị gói", () => {
  const offers = [{ id: "full", price: 179_000, open: true }, { id: "assisted", price: 379_000, open: true }];
  it("chuẩn hoá tài khoản, bỏ dấu tên; giá Làm hộ phải cao hơn", () => {
    const ok = billingSettingsSchema.parse({ offers, account: { bin: "970436", account: "0123 456-789", holder: " Đặng  Thuỷ " } });
    expect(ok.account).toEqual({ bin: "970436", account: "0123456789", holder: "DANG THUY" });
    expect(billingSettingsSchema.safeParse({ offers: [offers[0], { ...offers[1], price: 179_000 }], account: null }).success).toBe(false);
    expect(billingSettingsSchema.safeParse({ offers, account: { bin: "", account: "1", holder: "" } }).success).toBe(false);
  });
  it("bộ lọc giữ được qua URL, giá trị lạ thì về mặc định", () => {
    expect(orderFiltersSchema.parse({ view: "x", page: "-1", q: ["a"] })).toEqual({ q: "", view: "cho-kiem-tra", page: 1 });
    expect(ordersHref({ q: "a@b", view: "da-mo", page: 2 })).toBe("/quan-tri/goi?q=a%40b&trang-thai=da-mo&trang=2");
  });
});
