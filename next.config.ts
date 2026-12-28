import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Nhạc không đổi nội dung dưới cùng một tên; soạn bản mới thì đặt tên file mới.
  headers: async () => [{ source: "/nhac/:file", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }],
  // Ảnh chia sẻ đọc phông từ ổ đĩa, nên phải gói kèm khi đưa lên máy chủ.
  outputFileTracingIncludes: { "/[slug]/opengraph-image": ["./src/assets/*.ttf"] },
};

export default nextConfig;
