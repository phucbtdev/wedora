import type { Metadata } from "next";
import { TemplatesPanel } from "@/features/admin/templates-panel";

export const metadata: Metadata = { title: "Mẫu thiệp" };

export default function Page() {
  return <TemplatesPanel />;
}
