import { expect, it } from "vitest";
import { wishSchema } from "@/features/wishes/schema";
import { sampleWedding } from "@/lib/sample-wedding";
import { weddingContentSchema } from "@/lib/wedding";

const id = "0b3f5a0e-3f43-4b57-9a53-0f3d1d1c2a11";

it("lời chúc phải có tên và nội dung, dòng trống thừa được gom lại", () => {
  const ok = (author: string, message: string) => wishSchema.safeParse({ id, author, message }).success;
  expect([ok("An", "Chúc mừng"), ok(" ", "x"), ok("An", " \n "), ok("An", "x".repeat(501)), ok("a".repeat(81), "x")]).toEqual([true, false, false, false, false]);
  expect(wishSchema.parse({ id, author: " An ", message: "Một\n\n\n \nHai\nBa " })).toMatchObject({ author: "An", message: "Một\n\nHai\nBa" });
});

it("ẩn được phần lời chúc cùng mọi phần khác", () => {
  const hidden = ["families", "schedule", "rsvp", "story", "photos", "wishes", "gifts"];
  expect(weddingContentSchema.safeParse({ ...sampleWedding, hidden }).success).toBe(true);
});
