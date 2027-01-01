import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { HelpButton } from "@/components/help-button";
import { SiteHeader } from "@/components/site-header";
import { CoupleWall } from "@/features/couples/couple-wall";
import { listCouples } from "@/features/couples/repository";

// Tên và ngày cưới của người thật: xem được trên Wedora, nhưng không đưa lên công cụ tìm kiếm.
export const metadata: Metadata = { title: "Các cặp đôi", description: "Những tấm thiệp cưới được chính cặp đôi chia sẻ trên Wedora.", robots: { index: false, follow: false } };

// Trang được lưu sẵn cho mọi người; mỗi khi có thiệp lên, rời hoặc đổi thì `refreshCouples` xoá bản lưu. Mốc một giờ chỉ để dự phòng.
export const revalidate = 3600;
// Không dựng lúc triển khai mà lưu từ lần mở đầu tiên: thiệp bị gỡ trong lúc đang triển khai thì không hiện lại.
export const generateStaticParams = () => [];

export default async function Page({ params }: { params: Promise<{ trang?: string[] }> }) {
  const [requested, ...rest] = (await params).trang ?? [];
  if (rest.length > 0 || (requested !== undefined && !/^\d{1,6}$/.test(requested))) notFound();
  const result = await listCouples(requested);
  // Mỗi trang chỉ có một địa chỉ, để không lưu nhiều bản giống nhau.
  if (requested !== undefined && (result.page === 1 || String(result.page) !== requested)) redirect("/cap-doi");
  return (
    <>
      <SiteHeader />
      <main className="pt-3"><CoupleWall {...result} /></main>
      <HelpButton />
    </>
  );
}
