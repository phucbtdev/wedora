import { expect, it } from "vitest";
import { studioFiltersSchema, studiosHref } from "@/features/admin/studio-filters";
import { packSchema, perCredit, studioSchema } from "@/features/studio/schema";
import { canCreate, managesMany, usageOf } from "@/features/publish/weddings";
import { defaultPlans } from "@/lib/plans";
import { returnPath } from "@/lib/sign-in";
import { slugSchema } from "@/lib/slug";

const account = (credits: number | null) => ({ state: "signed-in" as const, email: "", name: "", photo: null, admin: false, weddings: [], billing: { studio: credits === null ? null : { name: "Studio Mây", credits }, plan: "full" as const, waiting: false, plans: defaultPlans } });

it("số điện thoại nhận nhiều cách viết, lưu về một dạng", () => {
  const s = { name: " Studio Mây ", area: "Huế", link: "" };
  for (const phone of ["0900 000 000", "+84 900.000.000", "84900000000", "(0900)-000-000"]) expect(studioSchema.parse({ ...s, phone })).toMatchObject({ name: "Studio Mây", phone: "0900000000" });
  for (const phone of ["", "12", "09000000001", "abc"]) expect(studioSchema.safeParse({ ...s, phone }).success).toBe(false);
});

it("gói lượt: chặn số lạ và tính giá mỗi thiệp", () => {
  const pack = { id: 1, credits: 10, price: 790_000, open: true };
  expect(packSchema.parse(pack)).toEqual(pack);
  for (const bad of [{ id: 4 }, { credits: 0 }, { credits: 1.5 }, { credits: 1001 }, { price: 999 }]) expect(packSchema.safeParse({ ...pack, ...bad }).success).toBe(false);
  expect(perCredit(pack)).toBe("79.000đ mỗi thiệp");
});

it("studio tạo thiệp theo số lượt còn lại, không theo gói", () => {
  expect([canCreate(account(3)), canCreate(account(0)), canCreate(account(null))]).toEqual([true, false, true]);
  expect([usageOf(account(1200)), usageOf(account(null))]).toEqual(["Còn 1.200 lượt tạo thiệp", "Đã tạo 0 trên 2 thiệp"]);
  expect([managesMany(account(0)), managesMany(account(null))]).toEqual([true, false]);
});

it("link nhận thiệp là nơi về hợp lệ sau đăng nhập; trang mới không bị thiệp chiếm đường link", () => {
  const ok = `/nhan-thiep/${"aB3_-".repeat(4)}abcd`;
  expect(returnPath(ok)).toBe(ok);
  for (const bad of [`${ok}x`, `${ok}?x=1`, "/nhan-thiep/", `//evil.com${ok}`]) expect(returnPath(bad)).toBe("/dang-nhap");
  for (const slug of ["studio", "dai-ly", "nhan-thiep"]) expect(slugSchema.safeParse(slug).success).toBe(false);
});

it("bộ lọc studio: giá trị lạ về mặc định", () => {
  expect(studioFiltersSchema.parse({ q: undefined, view: "x", page: "0" })).toEqual({ q: "", view: "cho-duyet", page: 1 });
  expect(studiosHref({ q: "", view: "tat-ca", page: 2 })).toBe("/quan-tri/studio?trang-thai=tat-ca&trang=2");
});
