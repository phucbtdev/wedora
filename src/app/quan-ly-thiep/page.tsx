import type { Metadata } from "next";
import { Suspense } from "react";
import { HelpButton } from "@/components/help-button";
import { SiteHeader } from "@/components/site-header";
import { CoupleTabBar } from "@/features/publish/couple-tab-bar";
import { ManageLoading, ManagePage } from "@/features/manage/manage-page";

export const metadata: Metadata = { title: "Quản lý thiệp", robots: { index: false } };

export default function Page() {
  return (
    <div className="flow-root min-h-dvh bg-grouped">
      <SiteHeader hideOnPhone />
      <main className="mx-auto max-w-[1200px] px-4 pt-4 pb-40 md:px-6 md:pt-8 md:pb-24">
        {/* Bộ lọc nằm trên URL, chỉ trình duyệt mới đọc được khi trang dựng sẵn. */}
        <Suspense fallback={<ManageLoading />}><ManagePage /></Suspense>
      </main>
      <HelpButton kind="aboveTabs" />
      <CoupleTabBar />
    </div>
  );
}
