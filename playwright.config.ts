import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Khoá Supabase cục bộ, để test tạo được tài khoản thử.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  use: { baseURL: "http://localhost:3100" },
  webServer: { command: "npm run start -- -p 3100", url: "http://localhost:3100", reuseExistingServer: false },
  projects: [
    { name: "dien-thoai", use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: "man-hinh-nho", use: { viewport: { width: 360, height: 740 } } },
    { name: "may-tinh", use: { viewport: { width: 1280, height: 800 } } },
  ],
});
