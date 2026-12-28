import { describe, expect, it } from "vitest";
import { slugSchema, suggestSlug } from "@/lib/slug";

describe("đường link thiệp", () => {
  it("gợi ý từ tên tiếng Việt", () => {
    expect(suggestSlug("Minh Anh", "Quốc Huy")).toBe("minhanh-quochuy");
    expect(suggestSlug("Đặng Thuỷ", "Nghiêng Ữ", "2027-10-17")).toBe("dangthuy-nghiengu-1710");
    expect(suggestSlug("", "")).toBe("");
  });
  it("từ chối đường dẫn của hệ thống và ký tự lạ", () => {
    for (const bad of ["dang-nhap", "API", "tao-thiep", "ab", "-abc", "a--b", "có dấu", "a/b", "a.txt", "x".repeat(61)]) {
      expect(slugSchema.safeParse(bad).success, bad).toBe(false);
    }
    expect(slugSchema.parse(" MinhAnh-Huy ")).toBe("minhanh-huy");
  });
});
