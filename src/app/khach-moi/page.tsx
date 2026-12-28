import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { CoupleTabBar } from "@/components/tab-bar";
import { ResponsesPanel } from "@/features/rsvp/responses-panel";

export const metadata: Metadata = { title: "Khách mời", robots: { index: false } };

export default function Page() {
  return (
    <div className="min-h-dvh bg-grouped">
      {/* Trên điện thoại, thanh tab ở cạnh dưới thay cho menu đầu trang. */}
      <div className="hidden md:block"><SiteHeader /></div>
      <main className="mx-auto max-w-[1040px] px-4 pt-4 pb-28 md:px-6 md:pt-8 md:pb-12"><ResponsesPanel /></main>
      <CoupleTabBar />
    </div>
  );
}
