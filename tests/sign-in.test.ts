import { expect, test } from "vitest";
import { PUBLISH_STEP, returnPath, signInHref } from "@/lib/sign-in";

test("đăng nhập xong mặc định về trang Tài khoản, chỉ quay lại các trang cho phép", () => {
  expect(returnPath(undefined)).toBe("/dang-nhap");
  for (const ok of [PUBLISH_STEP, "/khach-moi", "/quan-tri/nhac", "/nang-cap?goi=tron-ven", "/quan-tri/goi"]) expect(returnPath(ok)).toBe(ok);
  for (const bad of ["https://example.com", "//example.com", "/\\example.com", "/khach-moi/../x", "/quan-tri?x=1", "/nang-cap?goi=x", ["/khach-moi"], null]) expect(returnPath(bad)).toBe("/dang-nhap");
});

test("link đăng nhập nhớ nơi quay lại, kể cả khi lần trước lỗi", () => {
  expect(signInHref(undefined)).toBe("/dang-nhap");
  expect(signInHref("https://example.com", "1")).toBe("/dang-nhap?loi=1");
  expect(signInHref("/khach-moi")).toBe("/dang-nhap?tiep=%2Fkhach-moi");
  expect(new URLSearchParams(signInHref(PUBLISH_STEP, "khoa").split("?")[1]).get("tiep")).toBe(PUBLISH_STEP);
});
