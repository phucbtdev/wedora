import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ruouVang, songHy, vuonSom } from "@/templates";
import { CoupleNameInputs, LiveCover } from "./couple-names";

export function Hero() {
  return (
    <section className="overflow-hidden bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-6 pt-12 lg:grid-cols-2 lg:pt-14">
        <div className="min-w-0 lg:pb-12">
          <h1 className="max-w-[470px] text-title font-semibold md:text-display">Một tấm thiệp cưới online cho cả hai gia đình</h1>
          <p className="mt-4 mb-7 max-w-[460px]">
            Chọn mẫu, điền thông tin hai gia đình, gửi link cho khách qua Zalo. Nhập tên để thấy thiệp của mình ngay.
          </p>
          <CoupleNameInputs />
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
            <Button asChild variant="inverse" size="lg">
              <Link href="/tao-thiep">Tạo thiệp miễn phí</Link>
            </Button>
            <span className="text-sm">Chưa cần đăng ký</span>
          </div>
        </div>
        <div className="flex h-[426px] min-w-0 items-start justify-center">
          <div className="-mr-[84px] shrink-0 translate-y-14 -rotate-[7deg] overflow-hidden rounded-xl">
            <LiveCover templateId={ruouVang.id} width={250} />
          </div>
          <div className="relative z-10 shrink-0 overflow-hidden rounded-xl shadow-[0_18px_40px_rgb(40_8_22/0.45)]">
            <LiveCover templateId={songHy.id} width={286} />
          </div>
          <div className="-ml-[84px] shrink-0 translate-y-14 rotate-[7deg] overflow-hidden rounded-xl">
            <LiveCover templateId={vuonSom.id} width={250} />
          </div>
        </div>
      </div>
    </section>
  );
}
