import { expect, it } from "vitest";
import { pageNumbers, paginate } from "@/lib/paginate";
import { galleryHref, readFilter } from "@/features/gallery/filters";

const items = Array.from({ length: 20 }, (_, i) => i + 1);

it("cắt đúng trang, trang cuối có thể thiếu", () => {
  expect(paginate(items, "2", 9)).toEqual({ page: 2, pages: 3, items: items.slice(9, 18) });
  expect(paginate(items, "3", 9).items).toEqual([19, 20]);
  expect(paginate(items.slice(0, 9), "1", 9).pages).toBe(1);
});

it("số trang sai thì về trang gần nhất", () => {
  expect(["0", "-1", "abc", "1.5", "", undefined].map((p) => paginate(items, p, 9).page)).toEqual([1, 1, 1, 1, 1, 1]);
  expect(paginate(items, "999", 9).page).toBe(3);
  expect(paginate([], "4", 9)).toEqual({ page: 1, pages: 1, items: [] });
});

it("rút gọn dãy số bằng dấu ba chấm", () => {
  expect(pageNumbers(1, 3)).toEqual([1, 2, 3]);
  expect(pageNumbers(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  expect(pageNumbers(6, 12)).toEqual([1, null, 5, 6, 7, null, 12]);
  expect(pageNumbers(12, 12)).toEqual([1, null, 11, 12]);
});

it("link giữ bộ lọc, bộ lọc lạ thì hiện tất cả", () => {
  expect([galleryHref("tat-ca"), galleryHref("tat-ca", 2), galleryHref("ruc-ro", 3)]).toEqual(["/mau-thiep", "/mau-thiep?trang=2", "/mau-thiep?loc=ruc-ro&trang=3"]);
  expect([readFilter("mien-phi"), readFilter("tron-ven"), readFilter("toString"), readFilter(["mien-phi"])]).toEqual(["mien-phi", "tat-ca", "tat-ca", "tat-ca"]);
});
