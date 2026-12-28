import { expect, it } from "vitest";
import { contactSchema } from "@/features/contact/schema";
import { sampleWedding } from "@/lib/sample-wedding";
import { weddingContentSchema } from "@/lib/wedding";

const ok = (reply: string) => contactSchema.safeParse({ name: "Lan", reply, message: "Xin chào" }).success;

it("nhận email và số điện thoại, từ chối thứ khác", () => {
  expect(ok("lan@example.com")).toBe(true);
  expect(ok("0900 000 000")).toBe(true);
  expect(ok("+84 900 000 000")).toBe(true);
  expect(ok("lan@")).toBe(false);
  expect(ok("123")).toBe(false);
});

it("đám cưới mẫu đúng cấu trúc dữ liệu", () => {
  expect(weddingContentSchema.safeParse(sampleWedding).success).toBe(true);
  // Nội dung lưu trước khi có ảnh bìa vẫn phải đọc được.
  expect(weddingContentSchema.parse({ ...sampleWedding, coverPhoto: undefined }).coverPhoto).toBeNull();
});
