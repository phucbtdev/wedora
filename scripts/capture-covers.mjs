/**
 * Chụp bìa của từng mẫu thành ảnh nhẹ cho trang chủ và kho mẫu. Chạy lại mỗi khi thêm mẫu hoặc sửa bìa:
 *   npm run build && npm run start      (ở một cửa sổ khác)
 *   npm run covers                      (hoặc: npm run covers -- http://localhost:3199)
 * Chỉ chụp mẫu có thay đổi; thêm --all để chụp lại hết.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { coverIds, coverSource } from "./cover-source.mjs";

const args = process.argv.slice(2);
const site = args.find((a) => a.startsWith("http")) ?? "http://localhost:3000";
const list = new URL("../src/templates/cover-images.json", import.meta.url);
const out = new URL("../public/bia-mau/", import.meta.url);
mkdirSync(out, { recursive: true });
const known = JSON.parse(readFileSync(list, "utf8"));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
const result = {};
for (const id of coverIds) {
  result[id] = coverSource(id);
  if (known[id] === result[id] && !args.includes("--all")) continue;
  const response = await page.goto(`${site}/mau-thiep/${id}`, { waitUntil: "networkidle" });
  if (!response?.ok()) throw new Error(`Không mở được mẫu ${id}: ${response?.status()}`);
  const cover = page.locator("article .aspect-\\[390\\/700\\]").first();
  await cover.evaluate((el) => el.setAttribute("data-capture", ""));
  // Chỉ giữ bìa: thanh đầu trang, nút nhạc và hiệu ứng không thuộc về ảnh.
  await page.addStyleTag({ content: "body * { visibility: hidden !important } [data-capture], [data-capture] * { visibility: visible !important }" });
  await page.evaluate(() => document.fonts.ready);
  const { width, height } = await cover.boundingBox();
  if (width !== 390 || Math.round(height) !== 700) throw new Error(`Bìa ${id} có cỡ lạ: ${width}×${height}`);
  const shot = await cover.screenshot();
  for (const size of [360, 720]) {
    const { size: bytes } = await sharp(shot).resize(size).webp({ quality: 76, effort: 6 }).toFile(new URL(`${id}-${size}.webp`, out).pathname);
    console.log(`${id} ${size}px ${Math.round(bytes / 1024)} KB`);
  }
}
await browser.close();
writeFileSync(list, JSON.stringify(result, null, 2) + "\n");
