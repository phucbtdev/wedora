import { expect, test } from "vitest";
import { arrange, manageHref, matches, readView } from "@/features/manage/filters";
import type { PublishedWedding } from "@/features/publish/weddings";

const make = (id: string, over: Partial<PublishedWedding>): PublishedWedding => ({ weddingId: id, revision: 1, slug: id, visible: true, locked: "", listed: false, couple: id, templateId: "song-hy", date: "", updatedAt: `2027-01-0${id}`, responses: 0, news: { answers: 0, wishes: 0 }, plan: "free", planName: "Miễn phí", photos: 0, studio: false, ...over });
const view = (query = "") => readView(new URLSearchParams(query));
const ids = (list: PublishedWedding[], query: string) => arrange(list, view(query), "").items.map((w) => w.weddingId);

test("tìm không cần dấu, theo link, và link không trùng tên", () => {
  const w = { couple: "Đức & Thuỷ", slug: "thuy-duc" };
  expect(["duc", "ĐỨC", "thuy", "https://wedora.vn/thuy-duc?a=1", "/thuy-duc"].map((q) => matches(w, q))).toEqual([true, true, true, true, true]);
  expect(["lan", "https://wedora.vn/khac"].map((q) => matches(w, q))).toEqual([false, false]);
});

test("sắp xếp hai chiều; chưa có ngày cưới luôn ở cuối", () => {
  const list = [make("1", { date: "2027-05-01" }), make("2", {}), make("3", { date: "2027-02-01" })];
  expect(ids(list, "")).toEqual(["3", "2", "1"]);
  expect(ids(list, "sap-xep=ngay-cuoi")).toEqual(["3", "1", "2"]);
  expect(ids(list, "sap-xep=ngay-cuoi&chieu=giam")).toEqual(["1", "3", "2"]);
});

test("lọc theo nhóm; giá trị lạ trên URL thì về mặc định; link giữ bộ lọc", () => {
  const list = [make("1", { visible: false, listed: true }), make("2", { listed: true }), make("3", {})];
  expect(ids(list, "nhom=tam-an")).toEqual(["1"]);
  expect(ids(list, "nhom=cong-khai")).toEqual(["2"]);
  expect(view("nhom=toString&sap-xep=constructor&chieu=x")).toEqual({ group: "", sort: "cap-nhat", down: true, page: undefined });
  expect(manageHref(view("nhom=tam-an&sap-xep=ten&chieu=giam"), 2)).toBe("/quan-ly-thiep?nhom=tam-an&sap-xep=ten&chieu=giam&trang=2");
});
