import type { Metadata } from "next";
import { Editor } from "@/features/editor/editor";

export const metadata: Metadata = { title: "Tạo thiệp", description: "Chọn mẫu, điền thông tin hai gia đình và xem thiệp cưới của bạn ngay." };

export default function Page() {
  return <Editor />;
}
