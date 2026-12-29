import { expect, test } from "vitest";
import { fitText } from "@/templates/fit-text";

test("tên vừa phải nằm gọn một dòng, tên dài thì được xuống dòng", () => {
  const size = fitText(["Trọng Phúc", "Ngọc Tiền"], 72, 300, 0.5);
  expect(size * 0.5 * "Trọng Phúc".length).toBeLessThanOrEqual(300);
  expect(size).toBeGreaterThanOrEqual(54);
  expect(fitText(["An", "Vy"], 72, 300, 0.5)).toBe(72);
  expect(fitText(["Nguyễn Hoàng Bảo Khương", "Vy"], 72, 300, 0.5) * 0.5 * "Khương".length).toBeLessThanOrEqual(300);
});
