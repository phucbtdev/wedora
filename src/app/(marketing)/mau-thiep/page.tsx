import type { Metadata } from "next";
import { HelpButton } from "@/components/help-button";
import { SiteHeader } from "@/components/site-header";
import { TemplateGallery } from "@/features/gallery/template-gallery";
import { getCatalog } from "@/lib/supabase/catalog";

export const metadata: Metadata = { title: "Mẫu thiệp cưới online", description: "Xem các mẫu thiệp cưới online với tên của hai bạn, chọn mẫu và sửa nội dung ngay, chưa cần đăng ký." };

export default async function Page() {
  return (
    <>
      <SiteHeader />
      <main><TemplateGallery templates={(await getCatalog()).filter((t) => t.visible)} /></main>
      <HelpButton />
    </>
  );
}
