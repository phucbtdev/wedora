import { expect, test } from "vitest";
import { coverCrop } from "@/templates/share-image";

test("ảnh chia sẻ luôn kín khung và theo đúng vị trí đã chỉnh", () => {
  const frame = { width: 560, height: 630 };
  for (const photo of [{ width: 640, height: 960 }, { width: 960, height: 640 }, { width: 100, height: 100 }]) {
    for (const focus of [0, 30, 100]) {
      const c = coverCrop({ ...photo, focus }, frame);
      expect(c.left).toBeLessThanOrEqual(0.001);
      expect(c.top).toBeLessThanOrEqual(0.001);
      expect(c.left + c.width).toBeGreaterThanOrEqual(frame.width - 0.001);
      expect(c.top + c.height).toBeGreaterThanOrEqual(frame.height - 0.001);
      expect(c.width / c.height).toBeCloseTo(photo.width / photo.height);
    }
  }
  expect(coverCrop({ width: 640, height: 960, focus: 0 }, frame).top).toBeCloseTo(0);
  expect(coverCrop({ width: 640, height: 960, focus: 100 }, frame).top).toBeCloseTo(-210);
});
