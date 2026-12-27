import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Tạo thiệp", robots: { index: false } };

export default function Page() {
  return <ComingSoon title="Trình tạo thiệp đang được xây dựng">Bạn vẫn có thể xem thử tên của hai bạn trên các mẫu ở trang chủ.</ComingSoon>;
}
