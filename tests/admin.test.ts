import { expect, test } from "vitest";
import { filtersSchema, readSearch, weddingsHref } from "@/features/admin/filters";

test("bộ lọc lạ trên URL về mặc định", () => {
  expect(filtersSchema.parse({ q: undefined, status: "xoa", page: "-3" })).toEqual({ q: "", status: "tat-ca", page: 1 });
  const filters = { q: "Ngọc Tiền", status: "tam-an", page: 2 } as const;
  const url = new URL(weddingsHref(filters), "http://x");
  expect(filtersSchema.parse({ q: url.searchParams.get("q"), status: url.searchParams.get("trang-thai"), page: url.searchParams.get("trang") })).toEqual(filters);
});

test("tìm theo tên, email, đường link; ký tự đặc biệt không lọt vào câu truy vấn", () => {
  expect(readSearch("Đặng Thuỷ")).toEqual({ email: "", name: "Đặng Thuỷ", slug: "dangthuy" });
  expect(readSearch("An@Example.com")).toEqual({ email: "an@example.com", name: "", slug: "" });
  expect(readSearch("https://wedora.vn/minhanh-quochuy?a=1")).toEqual({ email: "", name: "", slug: "minhanh-quochuy" });
  expect(readSearch('%",id.gt.0)_\\').name).toBe("id.gt.0");
  expect(readSearch("%%%")).toEqual({ email: "", name: "", slug: "" });
});
