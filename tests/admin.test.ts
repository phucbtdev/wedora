import { expect, test } from "vitest";
import { accountFiltersSchema, matches, refusal } from "@/features/admin/account-filters";
import { moderationSchema, filtersSchema, readSearch, weddingsHref } from "@/features/admin/filters";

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

test("tài khoản: tìm không dấu, lọc theo trạng thái", () => {
  const an = { name: "Đặng Thuỷ An", email: "an@example.com", admin: true, locked: false };
  expect(matches(an, { q: "dang thuy", status: "tat-ca" })).toBe(true);
  expect(matches(an, { q: "AN@EX", status: "quan-tri" })).toBe(true);
  expect(matches(an, { q: "", status: "dang-khoa" })).toBe(false);
  expect(accountFiltersSchema.parse({ q: 1, status: "la", page: "x" })).toEqual({ q: "", status: "tat-ca", page: 1 });
});

test("không tự đổi mình, không khoá quản trị, không cấp quyền cho tài khoản đang khoá", () => {
  const plain = { admin: false, locked: false, self: false };
  for (const c of ["lock", "unlock", "grant", "revoke"] as const) expect(refusal(c, { ...plain, self: true })).not.toBe("");
  expect(refusal("lock", { ...plain, admin: true })).not.toBe("");
  expect(refusal("grant", { ...plain, locked: true })).not.toBe("");
  expect([refusal("lock", plain), refusal("grant", plain), refusal("revoke", { ...plain, admin: true }), refusal("unlock", { ...plain, locked: true })]).toEqual(["", "", "", ""]);
});

test("không xoá được chính mình và quản trị khác; khoá thiệp phải có lý do", () => {
  const user = { admin: false, locked: false, self: false };
  expect(refusal("delete", user)).toBe("");
  expect(refusal("delete", { ...user, admin: true })).not.toBe("");
  expect(refusal("delete", { ...user, self: true })).not.toBe("");
  const id = "3f0c1c0e-6a0f-4d57-9d0e-0a4c8f3a2b11";
  expect(moderationSchema.safeParse({ id, change: "lock" }).success).toBe(false);
  expect(moderationSchema.safeParse({ id, change: "lock", reason: "la" }).success).toBe(false);
  expect(moderationSchema.safeParse({ id, change: "lock", reason: "gia-mao" }).success).toBe(true);
  expect(moderationSchema.safeParse({ id, change: "unlock" }).success).toBe(true);
});
