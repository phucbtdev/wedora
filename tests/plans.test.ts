import { describe, expect, it, vi } from "vitest";
import { orderFiltersSchema, ordersHref, paymentAccountSchema } from "@/features/admin/order-filters";
import { planConflict, planSchema } from "@/features/admin/plan-schema";
import { sectionOf, sections } from "@/features/admin/sections";
import { banks } from "@/features/billing/banks";
import { amountFor, defaultPlans, featuresOf, formatMoney, highestPlan, mergePlans, overPlan, planCeiling, planFor, planForMore, planFromSlug, planHref, type Plan, type Plans } from "@/lib/plans";
import { MAX_PHOTOS } from "@/lib/wedding-view";

vi.mock("server-only", () => ({}));

const change = (id: keyof Plans, values: Partial<Plan>): Plans => ({ ...defaultPlans, [id]: { ...defaultPlans[id], ...values } });

describe("gói", () => {
  it("giá mặc định là 179.000đ và 379.000đ; đã mua Trọn vẹn thì lên Làm hộ chỉ trả phần chênh", () => {
    expect([defaultPlans.full, defaultPlans.assisted].map((p) => formatMoney(p.price))).toEqual(["179.000đ", "379.000đ"]);
    expect(amountFor(defaultPlans, "free", "full")).toBe(179_000);
    expect(amountFor(defaultPlans, "free", "assisted")).toBe(379_000);
    expect(amountFor(defaultPlans, "full", "assisted")).toBe(200_000);
  });
  it("không bán gói đang có, gói thấp hơn, gói đang ngừng, hay khi chênh lệch không dương", () => {
    expect([amountFor(defaultPlans, "full", "full"), amountFor(defaultPlans, "assisted", "full")]).toEqual([null, null]);
    const plans = change("full", { price: 500_000, open: false });
    expect([amountFor(plans, "free", "full"), amountFor(plans, "full", "assisted"), amountFor(plans, "free", "assisted")]).toEqual([null, null, 379_000]);
  });
  it("chỗ quản trị chưa sửa thì lấy mặc định, kể cả dòng lưu từ trước khi có đủ cột", () => {
    const old = { plan_id: "full", price: 200_000, is_open: false, name: null, note: null, weddings: null, photos: null, guests: null, months: null, perks: null };
    expect(mergePlans([old])).toEqual(change("full", { price: 200_000, open: false }));
    expect(mergePlans([{ ...old, name: "Vẹn toàn", photos: 30, perks: ["Quà"] }]).full).toMatchObject({ name: "Vẹn toàn", photos: 30, guests: 1000, perks: ["Quà"] });
  });
  it("nói rõ thứ vượt gói và chọn gói rẻ nhất đủ dùng", () => {
    const usage = { templateFree: true, templateName: "Song Hỷ", photos: 10 };
    expect(overPlan(defaultPlans.free, usage)).toEqual([]);
    expect(overPlan(defaultPlans.free, { ...usage, photos: 11 })).toEqual(["11 ảnh cưới"]);
    expect(overPlan(defaultPlans.free, { templateFree: false, templateName: "Rượu Vang", photos: 12 })).toEqual(["mẫu Rượu Vang", "12 ảnh cưới"]);
    expect(overPlan(defaultPlans.full, { ...usage, templateFree: false })).toEqual([]);
    const plans = change("full", { photos: 20 });
    expect([planFor(plans, "free", { ...usage, photos: 15 }), planFor(plans, "free", { ...usage, photos: 30 }), planFor(plans, "assisted", { ...usage, photos: 60 })]).toEqual(["full", "assisted", null]);
  });
  it("quyền lợi đi theo giới hạn thật; ngừng bán Trọn vẹn thì Làm hộ tự liệt kê đủ", () => {
    expect(featuresOf(change("full", { photos: 30, perks: ["Quà"] }), "full")).toEqual(["Tất cả các mẫu", "Tạo 2 thiệp", "30 ảnh cưới", "1.000 khách có link riêng", "Tắt được dòng Tạo bằng Wedora", "Lưu thiệp 24 tháng sau ngày cưới", "Quà"]);
    expect(featuresOf(defaultPlans, "free", ["Song Hỷ"])[0]).toBe("Mẫu Song Hỷ");
    expect(featuresOf(change("full", { photos: 30, name: "Đủ" }), "assisted").slice(0, 3)).toEqual(["Mọi thứ của gói Đủ", "Tạo 5 thiệp", "50 ảnh cưới"]);
    expect(featuresOf(change("full", { open: false }), "assisted")[0]).toBe("Tất cả các mẫu");
  });
  it("số thiệp mặc định là 1, 2, 5; mời lên gói rẻ nhất có nhiều thiệp hơn", () => {
    expect([defaultPlans.free, defaultPlans.full, defaultPlans.assisted].map((p) => p.weddings)).toEqual([1, 2, 5]);
    expect([planForMore(defaultPlans, "free"), planForMore(defaultPlans, "full"), planForMore(defaultPlans, "assisted")]).toEqual(["full", "assisted", null]);
    expect(planForMore(change("full", { weddings: 1 }), "free")).toBe("assisted");
    expect([highestPlan([]), highestPlan(["free", "assisted", "full"])]).toEqual(["free", "assisted"]);
  });
  it("trình sửa nhận đúng mức ảnh cao nhất quản trị đặt được", () => expect(planCeiling.photos).toBe(MAX_PHOTOS));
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
  it("bỏ dòng quyền lợi trống; gói miễn phí luôn 0đ và luôn mở", () => {
    expect(planSchema.parse({ ...defaultPlans.free, name: " Cơ bản ", price: 5000, open: false, perks: ["", " A ", " "] })).toEqual({ ...defaultPlans.free, name: "Cơ bản", perks: ["A"] });
    for (const bad of [{ weddings: 0 }, { weddings: 21 }, { weddings: 1.5 }, { photos: 51 }, { photos: 0 }, { guests: 1001 }, { price: 0 }, { name: " " }, { perks: ["x".repeat(61)] }, { perks: Array(9).fill("a") }]) expect(planSchema.safeParse({ ...defaultPlans.full, ...bad }).success, JSON.stringify(bad)).toBe(false);
  });
  it("gói cao phải đắt hơn, không kém gói thấp và không trùng tên", () => {
    expect(planConflict(defaultPlans)).toBe("");
    expect(planConflict(change("full", { price: 379_000 }))).toContain("phải cao hơn");
    expect(planConflict(change("full", { weddings: 6 }))).toContain("không được thấp hơn");
    expect(planConflict(change("full", { photos: 5 }))).toContain("không được thấp hơn");
    expect(planConflict(change("full", { name: "làm HỘ" }))).toContain("trùng tên");
  });
  it("chuẩn hoá tài khoản, bỏ dấu tên", () => {
    expect(paymentAccountSchema.parse({ bin: "970436", account: "0123 456-789", holder: " Đặng  Thuỷ " })).toEqual({ bin: "970436", account: "0123456789", holder: "DANG THUY" });
    expect(paymentAccountSchema.safeParse({ bin: "", account: "1", holder: "" }).success).toBe(false);
  });
  it("bộ lọc giữ được qua URL, giá trị lạ thì về mặc định", () => {
    expect(orderFiltersSchema.parse({ view: "x", page: "-1", q: ["a"] })).toEqual({ q: "", view: "cho-kiem-tra", page: 1 });
    expect(ordersHref({ q: "a@b", view: "da-mo", page: 2 })).toBe("/quan-tri/goi?q=a%40b&trang-thai=da-mo&trang=2");
  });
  it("menu quản trị có bốn mục, trang con sáng đúng mục", () => {
    expect(sections.map((s) => s.label)).toEqual(["Tổng quan", "Khách hàng", "Gói", "Kho mẫu"]);
    expect(["/quan-tri/tai-khoan", "/quan-tri/goi/cac-goi", "/quan-tri/nhac"].map((p) => sectionOf(p).label)).toEqual(["Khách hàng", "Gói", "Kho mẫu"]);
  });
});
