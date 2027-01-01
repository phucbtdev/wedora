import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { coverSource } from "../scripts/cover-source.mjs";
import { templates } from "../src/templates";
import images from "../src/templates/cover-images.json";

// Trang chủ và kho mẫu hiện ảnh chụp, nên sửa bìa mà quên chụp lại là khách xem nhầm mẫu cũ.
test.each(templates.map((t) => t.id))("ảnh bìa %s khớp với bìa hiện tại; nếu sai hãy chạy `npm run covers`", (id) => {
  expect((images as Record<string, string>)[id]).toBe(coverSource(id));
  for (const width of [360, 720]) expect(existsSync(`public/bia-mau/${id}-${width}.webp`)).toBe(true);
});
