import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Đăng nhập", robots: { index: false } };

export default function Page() {
  return <ComingSoon title="Đăng nhập đang được xây dựng">Tính năng tài khoản chưa mở. Mời bạn quay lại sau.</ComingSoon>;
}
