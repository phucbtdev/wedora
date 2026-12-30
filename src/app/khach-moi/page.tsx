import type { Metadata } from "next";
import { HelpButton } from "@/components/help-button";
import { SiteHeader } from "@/components/site-header";
import { CoupleTabBar } from "@/features/publish/couple-tab-bar";
import { ResponsesPanel } from "@/features/rsvp/responses-panel";

export const metadata: Metadata = { title: "Khách mời", robots: { index: false }, manifest: "/manifest.webmanifest" };

export default async function Page({ searchParams }: { searchParams: Promise<{ thiep?: string | string[] }> }) {
  const { thiep } = await searchParams;
  const weddingId = typeof thiep === "string" ? thiep : undefined;
  return (
    <div className="flow-root min-h-dvh bg-grouped">
      {/* Trên điện thoại, thanh tab ở cạnh dưới thay cho menu đầu trang. */}
      <SiteHeader hideOnPhone />
      <main className="mx-auto max-w-[1040px] px-4 pt-4 pb-40 md:px-6 md:pt-8 md:pb-24"><ResponsesPanel key={weddingId} weddingId={weddingId} /></main>
      <HelpButton kind="aboveTabs" />
      <CoupleTabBar />
    </div>
  );
}
