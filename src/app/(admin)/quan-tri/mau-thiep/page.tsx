import type { Metadata } from "next";
import { TemplatesPanel } from "@/features/admin/templates-panel";
import { TemplateTabs } from "@/features/admin/template-tabs";

export const metadata: Metadata = { title: "Mẫu thiệp" };

export default function Page() {
  return (
    <>
      <TemplateTabs current="/quan-tri/mau-thiep" />
      <h1 className="mb-2 text-title font-semibold">Mẫu thiệp</h1>
      <TemplatesPanel />
    </>
  );
}
