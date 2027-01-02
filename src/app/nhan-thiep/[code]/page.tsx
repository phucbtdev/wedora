import type { Metadata } from "next";
import { HelpButton } from "@/components/help-button";
import { SiteHeader } from "@/components/site-header";
import { ClaimPanel } from "@/features/studio/claim-panel";
import { readOffer } from "@/features/studio/repository";
import { claimCodeSchema } from "@/features/studio/schema";
import { isSupabaseConfigured } from "@/lib/supabase/config";

// Mã trong địa chỉ mở được quyền nhận thiệp, nên không gửi địa chỉ này sang trang khác.
export const metadata: Metadata = { title: "Nhận thiệp cưới", robots: { index: false }, referrer: "no-referrer" };

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const code = claimCodeSchema.safeParse((await params).code);
  const offer = code.success && isSupabaseConfigured() ? await readOffer(code.data) : null;
  return (
    <div className="flow-root min-h-dvh bg-grouped">
      <SiteHeader />
      <main className="mx-auto max-w-[560px] px-4 pt-4 pb-40 md:pt-8 md:pb-24">
        <h1 className="mb-4 flex min-h-11 items-center pl-1 text-title font-semibold">Nhận thiệp cưới</h1>
        <ClaimPanel code={code.data ?? ""} offer={offer} />
      </main>
      <HelpButton />
    </div>
  );
}
