import Link from "next/link";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { CoupleCard } from "./couple-card";
import type { listCouples } from "./repository";

// Bề rộng bìa (px): điện thoại vừa hai cột, từ máy tính bảng vừa ba cột.
const wallWidth = "[--cover-w:148] min-[390px]:[--cover-w:163] min-[412px]:[--cover-w:174] sm:[--cover-w:184] md:[--cover-w:216] lg:[--cover-w:272]";
const wall = "mt-8 flex flex-wrap justify-center gap-x-4 gap-y-10 md:mt-12 md:gap-x-8 md:gap-y-14 lg:gap-x-12";
const page = "mx-auto max-w-[960px] px-6 pt-8 pb-28 md:pt-14";

function WallHeading() {
  return (
    <div className="text-center">
      <h1 className="text-title font-semibold md:text-display">Các cặp đôi</h1>
      <p className="mt-2 text-balance text-muted-foreground">Bấm vào một tấm thiệp để chung vui cùng họ.</p>
    </div>
  );
}

export function CoupleWall({ total, page: current, pages, couples }: Awaited<ReturnType<typeof listCouples>>) {
  return (
    <div className={page}>
      <WallHeading />
      {couples.length === 0 ? (
        <div className="mx-auto mt-8 max-w-md rounded-3xl bg-background p-6 text-center">
          <h2 className="text-xl font-semibold">Chưa có cặp đôi nào ở đây</h2>
          <p className="mt-2 text-muted-foreground">Bạn đã có thiệp? Hãy xuất bản, rồi bật <strong className="font-semibold text-foreground">Hiện trên trang Các cặp đôi</strong> để là cặp đầu tiên.</p>
        </div>
      ) : (
        // Chỉ một cặp thì cho bìa lớn hẳn, để trang không bị trống.
        <ul aria-label="Các cặp đôi" className={`${wall} ${total === 1 ? "[--cover-w:240] sm:[--cover-w:280]" : wallWidth}`}>
          {couples.map((c, i) => <CoupleCard key={c.slug} couple={c} index={i} />)}
        </ul>
      )}
      <div className="mt-14 empty:hidden"><Pagination page={current} pages={pages} href={(n) => (n === 1 ? "/cap-doi" : `/cap-doi?trang=${n}`)} label="Các trang cặp đôi" /></div>
      <div className="mt-14 text-center"><Button asChild size="lg"><Link href="/tao-thiep">Tạo thiệp của bạn</Link></Button></div>
    </div>
  );
}

export function WallSkeleton() {
  return (
    <div aria-hidden="true" className={page}>
      <WallHeading />
      <div className={`${wall} ${wallWidth}`}>
        {[1, 2, 3].map((n) => <div key={n} className="aspect-[390/700] w-[calc(var(--cover-w)*1px)] rounded-3xl bg-border max-sm:last:hidden motion-safe:animate-pulse" />)}
      </div>
    </div>
  );
}
