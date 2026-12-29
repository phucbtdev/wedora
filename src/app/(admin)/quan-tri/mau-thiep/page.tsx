import type { Metadata } from "next";
import { TemplatesPanel } from "@/features/admin/templates-panel";

export const metadata: Metadata = { title: "Mẫu thiệp" };

export default function Page() {
  return (
    <>
      <h1 className="mb-2 text-title font-semibold">Mẫu thiệp</h1>
      <TemplatesPanel />
    </>
  );
}
