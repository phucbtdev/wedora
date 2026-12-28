import { expect, it } from "vitest";
import { readProfile } from "@/lib/supabase/profile";

it("lấy tên và ảnh từ tài khoản Google", () => {
  expect(readProfile({ full_name: " Nguyễn Thuỷ ", avatar_url: "https://lh3.googleusercontent.com/a/x=s96-c" })).toEqual({ name: "Nguyễn Thuỷ", photo: "https://lh3.googleusercontent.com/a/x=s96-c" });
});

it("bỏ ảnh từ nơi khác và dữ liệu sai kiểu", () => {
  for (const avatar_url of ["https://example.com/a.png", "http://lh3.googleusercontent.com/a", "https://googleusercontent.com.example.com/a", "javascript:alert(1)", 5]) {
    expect(readProfile({ avatar_url }).photo).toBeNull();
  }
  expect(readProfile(undefined)).toEqual({ name: "", photo: null });
});
