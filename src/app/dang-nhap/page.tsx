import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { CoupleTabBar } from "@/components/tab-bar";
import { AccountPanel } from "@/features/publish/account-panel";

export const metadata: Metadata = { title: "Tài khoản", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ loi?: string }> }) {
  const { loi } = await searchParams;
  return (
    <div className="min-h-dvh bg-grouped">
      <div className="hidden md:block"><SiteHeader /></div>
      <main className="mx-auto max-w-[560px] px-4 pt-4 pb-28 md:pt-8 md:pb-12"><AccountPanel failed={loi !== undefined} /></main>
      <CoupleTabBar />
    </div>
  );
}
