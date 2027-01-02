import type { Metadata } from "next";
import { HelpButton } from "@/components/help-button";
import { SiteHeader } from "@/components/site-header";
import { CoupleTabBar } from "@/features/publish/couple-tab-bar";
import { StudioPanel } from "@/features/studio/studio-panel";
import { getPlans } from "@/lib/supabase/plans";

export const metadata: Metadata = { title: "Dành cho studio, đại lý", description: "Tạo thiệp cưới online cho khách hàng của bạn với giá theo lượt." };

export default async function Page() {
  const { full } = await getPlans();
  return (
    <div className="flow-root min-h-dvh bg-grouped">
      <SiteHeader hideOnPhone />
      <main className="mx-auto max-w-[560px] px-4 pt-4 pb-40 md:pt-8 md:pb-24">
        <h1 className="mb-4 flex min-h-11 items-center pl-1 text-title font-semibold">Studio, đại lý</h1>
        <StudioPanel fullName={full.name} />
      </main>
      <HelpButton kind="aboveTabs" />
      <CoupleTabBar />
    </div>
  );
}
