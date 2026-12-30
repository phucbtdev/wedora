import type { Metadata } from "next";
import { HelpButton } from "@/components/help-button";
import { SiteHeader } from "@/components/site-header";
import { CoupleTabBar } from "@/features/publish/couple-tab-bar";
import { returnPath } from "@/lib/sign-in";
import { AccountPanel } from "@/features/publish/account-panel";

export const metadata: Metadata = { title: "Tài khoản", robots: { index: false }, manifest: "/manifest.webmanifest" };

export default async function Page({ searchParams }: { searchParams: Promise<{ loi?: string; tiep?: string | string[] }> }) {
  const { loi, tiep } = await searchParams;
  return (
    <div className="flow-root min-h-dvh bg-grouped">
      <SiteHeader hideOnPhone />
      <main className="mx-auto max-w-[560px] px-4 pt-4 pb-40 md:pt-8 md:pb-24"><AccountPanel failed={loi !== undefined} locked={loi === "khoa"} next={returnPath(tiep)} /></main>
      <HelpButton kind="aboveTabs" />
      <CoupleTabBar />
    </div>
  );
}
