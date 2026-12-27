import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  { ignores: [".next/**", "out/**", "next-env.d.ts", "playwright-report/**", "test-results/**"] },
  {
    // Mẫu thiệp chỉ hiển thị: không phụ thuộc giao diện quản lý hay nguồn dữ liệu.
    files: ["src/templates/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: ["@/features/*", "@/components/ui/*", "@supabase/*"] }],
    },
  },
];
export default config;
