import { Clock, Gem } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/ui/grouped-list";
import { formatMoney, planHref } from "@/lib/plans";

/** Trong hộp xuất bản: thiệp dùng thứ gói miễn phí không có. Nói rõ là gì, giá bao nhiêu và cách khác nếu không muốn trả. */
export function PlanNotice({ reasons, billing, weddingId }: { reasons: string[]; billing: { waiting: boolean; fullPrice: number | null }; weddingId?: string }) {
  if (billing.waiting) {
    return (
      <div className="flex flex-col gap-4 rounded-3xl bg-background p-5">
        <div className="flex gap-3"><IconTile color="gold"><Clock /></IconTile><p className="min-w-0 flex-1">Wedora đang kiểm tra khoản chuyển của bạn. Mở gói xong là xuất bản được ngay.</p></div>
        <Button asChild size="lg" variant="outline"><Link href={planHref(undefined, weddingId)}>Xem đơn đăng ký</Link></Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-background p-5">
      <div className="flex gap-3">
        <IconTile color="gold"><Gem /></IconTile>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Thiệp này cần gói Trọn vẹn</p>
          <p className="mt-1">Bạn đang dùng {reasons.join(" và ")}. {billing.fullPrice === null ? "Wedora đang tạm ngưng nhận đăng ký gói." : `Trả một lần ${formatMoney(billing.fullPrice)}, không phí hằng tháng.`}</p>
        </div>
      </div>
      {billing.fullPrice !== null && <Button asChild size="lg"><Link href={planHref("full", weddingId)}>Đăng ký gói Trọn vẹn</Link></Button>}
      <p className="text-sm text-muted-foreground">Muốn dùng miễn phí, hãy đổi sang mẫu miễn phí và giữ tối đa 10 ảnh. Nội dung vẫn còn nguyên.</p>
    </div>
  );
}
