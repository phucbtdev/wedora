import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Khoá Supabase cục bộ, để test tạo được tài khoản thử.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const ALONE = ["admin-templates.spec.ts", "admin-music.spec.ts", "admin-plans.spec.ts", "admin-sepay.spec.ts", "admin-studio.spec.ts"];

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  use: { baseURL: "http://localhost:3100" },
  webServer: { command: "npm run start -- -p 3100", url: "http://localhost:3100", reuseExistingServer: false },
  projects: [
    // Đổi danh mục mẫu kho nhạc hay giá gói là đổi cả website, nên chạy một mình sau khi mọi test khác xong.
    { name: "danh-muc-mau", testMatch: ALONE, dependencies: ["dien-thoai", "man-hinh-nho", "may-tinh"], use: { viewport: { width: 360, height: 740 } } },
    { name: "dien-thoai", testIgnore: ALONE, use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: "man-hinh-nho", testIgnore: ALONE, use: { viewport: { width: 360, height: 740 } } },
    { name: "may-tinh", testIgnore: ALONE, use: { viewport: { width: 1280, height: 800 } } },
  ],
});
