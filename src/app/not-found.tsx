import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flow-root min-h-dvh bg-grouped">
      <SiteHeader />
      <main className="mx-auto mt-6 flex w-[calc(100%-32px)] max-w-[560px] flex-col items-start gap-4 rounded-3xl bg-background p-6">
        <h1 className="text-title font-semibold">Không tìm thấy trang này</h1>
        <p className="max-w-md text-muted-foreground">Nếu bạn được mời cưới, hãy kiểm tra lại đường link hoặc hỏi người đã gửi.</p>
        <Button asChild size="lg"><Link href="/">Về trang chủ</Link></Button>
      </main>
    </div>
  );
}
