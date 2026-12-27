import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://localhost:3100" },
  webServer: { command: "npm run start -- -p 3100", url: "http://localhost:3100", reuseExistingServer: false },
  projects: [
    { name: "dien-thoai", use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: "man-hinh-nho", use: { viewport: { width: 360, height: 740 } } },
    { name: "may-tinh", use: { viewport: { width: 1280, height: 800 } } },
  ],
});
