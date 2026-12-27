import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Ảnh chia sẻ đọc phông từ ổ đĩa, nên phải gói kèm khi đưa lên máy chủ.
  outputFileTracingIncludes: { "/[slug]/opengraph-image": ["./src/assets/*.ttf"] },
};

export default nextConfig;
