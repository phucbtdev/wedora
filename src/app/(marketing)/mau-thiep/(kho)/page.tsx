import type { Metadata } from "next";
import { HelpButton } from "@/components/help-button";
import { SiteHeader } from "@/components/site-header";
import { readPlan } from "@/features/gallery/filters";
import { TemplateGallery } from "@/features/gallery/template-gallery";

export const metadata: Metadata = { title: "Mẫu thiệp cưới online", description: "Xem các mẫu thiệp cưới online với tên của hai bạn, chọn mẫu và sửa nội dung ngay, chưa cần đăng ký." };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { goi, trang } = await searchParams;
  return (
    <>
      <SiteHeader />
      <main><TemplateGallery plan={readPlan(goi)} requestedPage={typeof trang === "string" ? trang : undefined} /></main>
      <HelpButton />
    </>
  );
}
