import { expect, it } from "vitest";
import { site } from "@/lib/site";

it("số Zalo để trống hoặc viết liền đủ 10 số, để link mở đúng người", () => {
  if (site.zalo !== null) expect(site.zalo).toMatch(/^0\d{9}$/);
});
