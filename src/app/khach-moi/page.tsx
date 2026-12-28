import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { TabBar } from "@/components/tab-bar";
import { ResponsesPanel } from "@/features/rsvp/responses-panel";

export const metadata: Metadata = { title: "Khách mời", robots: { index: false } };

export default function Page() {
  return (
    <>
      {/* Trên điện thoại, thanh tab ở cạnh dưới thay cho menu đầu trang. */}
      <div className="hidden md:block"><SiteHeader /></div>
      <main className="min-h-dvh bg-grouped pt-4 pb-28 md:pt-10 md:pb-12">
        <div className="mx-auto max-w-[1040px] px-4 md:px-6"><ResponsesPanel /></div>
      </main>
      <TabBar />
    </>
  );
}
