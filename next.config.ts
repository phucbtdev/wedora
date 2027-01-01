import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Nhạc không đổi nội dung dưới cùng một tên; soạn bản mới thì đặt tên file mới. Ảnh bìa mẫu có mã phiên bản trong địa chỉ.
  headers: async () => ["/nhac/:file", "/bia-mau/:file"].map((source) => ({ source, headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] })),
  // Số trang từng nằm sau dấu hỏi; nay là một phần của địa chỉ để từng trang được lưu sẵn.
  redirects: async () => [{ source: "/cap-doi", has: [{ type: "query", key: "trang", value: "(?<so>\\d{1,6})" }], destination: "/cap-doi/:so", permanent: false }],
  // Ảnh chia sẻ đọc phông từ ổ đĩa, nên phải gói kèm khi đưa lên máy chủ.
  outputFileTracingIncludes: { "/[slug]/anh-chia-se": ["./src/assets/*.ttf"] },
};

export default nextConfig;
