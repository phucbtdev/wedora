import { expect, test } from "vitest";
import { daysUntil } from "@/lib/dates";
import { pageOf } from "@/lib/paginate";
import { slugSchema } from "@/lib/slug";

test("đếm ngày đến lễ cưới, qua năm nhuận và ngày đã qua", () => {
  expect(daysUntil("2028-02-28", "2028-03-01")).toBe(2);
  expect(daysUntil("2027-10-17", "2027-10-17")).toBe(0);
  expect(daysUntil("2027-10-17", "2027-10-10")).toBe(-7);
  expect(daysUntil("2027-10-17", "")).toBeNull();
});

test("trang quá lớn thì về trang cuối, chưa có ai thì là trang một", () => {
  expect(pageOf(25, "9", 12)).toEqual({ page: 3, pages: 3, start: 24 });
  expect(pageOf(0, undefined, 12)).toEqual({ page: 1, pages: 1, start: 0 });
});

test("không ai lấy được đường link của trang Các cặp đôi", () => {
  expect(slugSchema.safeParse("cap-doi").success).toBe(false);
});
