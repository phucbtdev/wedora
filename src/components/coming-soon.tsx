import Link from "next/link";
import { SiteHeader } from "./site-header";
import { Button } from "./ui/button";

/** Trang tạm cho phần chưa xây, để không có link nào dẫn tới trang lỗi. */
export function ComingSoon({ title, children }: { title: string; children: string }) {
  return (
    <>
      <SiteHeader />
      <main className="bg-primary text-primary-foreground">
        <div className="mx-auto flex min-h-[60svh] max-w-[1200px] flex-col items-start justify-center gap-4 px-6 py-16">
          <h1 className="text-title font-semibold md:text-display">{title}</h1>
          <p className="max-w-md">{children}</p>
          <Button asChild variant="inverse" size="lg" className="mt-2">
            <Link href="/">Về trang chủ</Link>
          </Button>
        </div>
      </main>
    </>
  );
}
