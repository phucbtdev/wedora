import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-[1200px] flex-col items-start gap-4 px-6 py-16">
        <h1 className="text-title font-semibold">Không tìm thấy trang này</h1>
        <p className="max-w-md text-muted-foreground">Nếu bạn được mời cưới, hãy kiểm tra lại đường link hoặc hỏi người đã gửi.</p>
        <Button asChild><Link href="/">Về trang chủ</Link></Button>
      </main>
    </>
  );
}
