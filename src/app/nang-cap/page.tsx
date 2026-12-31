import type { Metadata } from "next";
import { HelpButton } from "@/components/help-button";
import { SiteHeader } from "@/components/site-header";
import { PlanPanel } from "@/features/billing/plan-panel";
import { CoupleTabBar } from "@/features/publish/couple-tab-bar";
import { planFromSlug } from "@/lib/plans";
import { getOffers } from "@/lib/supabase/plans";

export const metadata: Metadata = { title: "Gói của bạn", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ goi?: string | string[]; thiep?: string | string[] }> }) {
  const { goi, thiep } = await searchParams;
  return (
    <div className="flow-root min-h-dvh bg-grouped">
      <SiteHeader hideOnPhone />
      <main className="mx-auto max-w-[560px] px-4 pt-4 pb-40 md:pt-8 md:pb-24">
        <h1 className="mb-4 flex min-h-11 items-center pl-1 text-title font-semibold">Gói của bạn</h1>
        <PlanPanel offers={await getOffers()} wanted={planFromSlug(goi)} weddingId={typeof thiep === "string" ? thiep : undefined} />
      </main>
      <HelpButton kind="aboveTabs" />
      <CoupleTabBar />
    </div>
  );
}
