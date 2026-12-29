import { LogoLoader } from "@/components/logo-loader";
import { SiteHeader } from "@/components/site-header";
import { WallSkeleton } from "@/features/couples/couple-wall";

export default function Loading() {
  return (
    <>
      <SiteHeader />
      <main className="pt-3">
        <p role="status" className="sr-only">Đang mở danh sách cặp đôi…</p>
        <WallSkeleton />
        <LogoLoader />
      </main>
    </>
  );
}
