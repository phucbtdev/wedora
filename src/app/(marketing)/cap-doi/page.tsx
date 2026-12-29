import type { Metadata } from "next";
import { HelpButton } from "@/components/help-button";
import { SiteHeader } from "@/components/site-header";
import { CoupleWall } from "@/features/couples/couple-wall";
import { listCouples } from "@/features/couples/repository";

// Tên và ngày cưới của người thật: xem được trên Wedora, nhưng không đưa lên công cụ tìm kiếm.
export const metadata: Metadata = { title: "Các cặp đôi", description: "Những tấm thiệp cưới được chính cặp đôi chia sẻ trên Wedora.", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { trang } = await searchParams;
  const result = await listCouples(typeof trang === "string" ? trang : undefined);
  return (
    <>
      <SiteHeader />
      <main className="pt-3"><CoupleWall {...result} /></main>
      <HelpButton />
    </>
  );
}
