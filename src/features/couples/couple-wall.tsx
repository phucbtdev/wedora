import Link from "next/link";
import type { ReactNode } from "react";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { CoupleCard } from "./couple-card";
import type { listCouples } from "./repository";

// Bề rộng bìa (px): điện thoại vừa hai cột, máy tính vừa bốn cột.
export const wallWidth = "[--cover-w:148] min-[390px]:[--cover-w:160] sm:[--cover-w:200] xl:[--cover-w:240]";
const wall = "mx-auto flex max-w-[1200px] flex-wrap justify-center gap-x-5 gap-y-12 px-4 sm:gap-x-10 sm:gap-y-16 xl:gap-x-12";

/** Mảng đỏ mận ở đầu trang. Bìa thiệp nằm đè lên mép dưới, nên phần dưới chừa trống. */
export function WallHero({ children }: { children?: ReactNode }) {
  return (
    <div className="relative mx-3 max-w-[1320px] overflow-hidden rounded-4xl bg-primary px-5 pt-12 pb-52 text-center text-primary-foreground sm:pt-16 sm:pb-64 min-[1344px]:mx-auto">
      <svg aria-hidden="true" viewBox="0 0 640 420" fill="none" stroke="currentColor" className="absolute top-1/2 left-1/2 w-[900px] max-w-none -translate-1/2 opacity-12">
        <circle cx="225" cy="210" r="190" strokeWidth="14" /><circle cx="415" cy="210" r="190" strokeWidth="14" />
        <circle cx="225" cy="210" r="166" strokeWidth="2" /><circle cx="415" cy="210" r="166" strokeWidth="2" />
      </svg>
      <div className="relative">
        <h1 className="text-title font-semibold md:text-display">Các cặp đôi của Wedora</h1>
        <p className="mx-auto mt-3 max-w-[480px]">Những tấm thiệp được chính cặp đôi chia sẻ. Bấm vào một tấm để mở ra và chung vui cùng họ.</p>
        {children}
      </div>
    </div>
  );
}

export function CoupleWall({ total, page, pages, couples }: Awaited<ReturnType<typeof listCouples>>) {
  return (
    <div className="pb-20">
      <WallHero>
        <Button asChild variant="inverse" size="lg" className="mt-6"><Link href="/tao-thiep">Tạo thiệp của bạn</Link></Button>
        {total > 0 && <p className="mt-4 text-sm">{total.toLocaleString("vi-VN")} cặp đôi đang chia sẻ thiệp</p>}
      </WallHero>
      {couples.length === 0 ? (
        <div className="relative mx-auto -mt-36 max-w-md px-6 sm:-mt-44">
          <div className="rounded-3xl bg-background p-6 text-center">
            <h2 className="text-xl font-semibold">Chưa có cặp đôi nào ở đây</h2>
            <p className="mt-2 text-muted-foreground">Bạn đã có thiệp? Hãy xuất bản, rồi bật <strong className="font-semibold text-foreground">Hiện trên trang Các cặp đôi</strong> để là cặp đầu tiên.</p>
          </div>
        </div>
      ) : (
        // Chỉ một cặp thì cho bìa lớn hẳn, để trang không bị trống.
        <ul aria-label="Các cặp đôi" className={`relative -mt-36 sm:-mt-44 ${wall} ${total === 1 ? "[--cover-w:240] sm:[--cover-w:280]" : `${wallWidth} max-sm:*:even:mt-10`}`}>
          {couples.map((c, i) => <CoupleCard key={c.slug} couple={c} index={i} />)}
        </ul>
      )}
      <div className="mt-16 empty:hidden"><Pagination page={page} pages={pages} href={(n) => (n === 1 ? "/cap-doi" : `/cap-doi?trang=${n}`)} label="Các trang cặp đôi" /></div>
    </div>
  );
}

export function WallSkeleton() {
  return (
    <div aria-hidden="true">
      <WallHero><div className="mt-6 h-12" /><div className="mt-4 h-5" /></WallHero>
      <div className={`relative -mt-36 sm:-mt-44 ${wall} ${wallWidth}`}>
        {[1, 2, 3, 4].map((n) => <div key={n} className="aspect-[390/700] w-[calc(var(--cover-w)*1px)] rounded-3xl bg-border motion-safe:animate-pulse" />)}
      </div>
    </div>
  );
}
