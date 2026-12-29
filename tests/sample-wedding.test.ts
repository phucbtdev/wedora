import { expect, it } from "vitest";
import { sampleWedding } from "@/lib/sample-wedding";
import { weddingContentSchema } from "@/lib/wedding";

it("đám cưới mẫu đúng cấu trúc dữ liệu", () => {
  expect(weddingContentSchema.safeParse(sampleWedding).success).toBe(true);
  // Nội dung lưu trước khi có ảnh bìa vẫn phải đọc được.
  expect(weddingContentSchema.parse({ ...sampleWedding, coverPhoto: undefined }).coverPhoto).toBeNull();
});
