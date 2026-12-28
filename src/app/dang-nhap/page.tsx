import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { AccountPanel } from "@/features/publish/account-panel";

export const metadata: Metadata = { title: "Đăng nhập", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ loi?: string }> }) {
  const { loi } = await searchParams;
  return (
    <>
      <SiteHeader />
      <main className="border-t border-border">
        <div className="mx-auto flex max-w-[520px] flex-col gap-5 px-6 py-16">
          <h1 className="text-title font-semibold">Đăng nhập</h1>
          <AccountPanel failed={loi !== undefined} />
        </div>
      </main>
    </>
  );
}
