import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { expect, test } from "vitest";

// Khách mở thiệp bằng 4G: tranh nặng làm bìa hiện chậm. Quá mức thì chạy `npm run art`.
test("mỗi tranh của mẫu dưới 35 KB sau nén", () => {
  const root = "src/templates";
  const heavy = readdirSync(root, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".svg") && gzipSync(readFileSync(join(root, f))).length > 35 * 1024);
  expect(heavy).toEqual([]);
});
