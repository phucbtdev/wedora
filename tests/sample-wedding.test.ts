import { expect, it } from "vitest";
import { sampleWedding } from "@/lib/sample-wedding";
import { allPhotos, publishedContentSchema, weddingContentSchema } from "@/lib/wedding";

it("đám cưới mẫu đúng cấu trúc dữ liệu", () => {
  expect(weddingContentSchema.safeParse(sampleWedding).success).toBe(true);
  // Nội dung lưu trước khi có ảnh bìa vẫn phải đọc được.
  expect(weddingContentSchema.parse({ ...sampleWedding, coverPhoto: undefined }).coverPhoto).toBeNull();
});

it("tài khoản lưu trước khi có ảnh QR vẫn đọc được, và ảnh QR nằm trong danh sách ảnh cần giữ", () => {
  const old = { id: "g", owner: "A", bank: "B", account: "1" };
  expect(weddingContentSchema.parse({ ...sampleWedding, gifts: [old] }).gifts[0]!.qr).toBeNull();
  const qr = { id: "qr", key: "7b0f7c0e-1f5b-4a53-9a5b-0d9f3f1f7d11", width: 10, height: 20 };
  const stored = publishedContentSchema.parse({ ...sampleWedding, photos: [], gifts: [old, { ...old, id: "h", qr }] });
  expect(allPhotos<{ key: string }>(stored).map((p) => p.key)).toEqual([qr.key]);
});
