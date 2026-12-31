import { Clock, Gem } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/ui/grouped-list";
import { amountFor, formatMoney, planHref, type PaidPlanId, type PlanId, type Plans } from "@/lib/plans";

type Props = { /** Thứ trong thiệp mà gói hiện có không có */ reasons: string[]; plans: Plans; from: PlanId; /** Gói rẻ nhất đủ cho thiệp này, null khi không có */ target: PaidPlanId | null; waiting: boolean; weddingId?: string };

/** Trong hộp xuất bản: thiệp dùng thứ gói hiện có không có. Nói rõ là gì, giá bao nhiêu và cách khác nếu không muốn trả. */
export function PlanNotice({ reasons, plans, from, target, waiting, weddingId }: Props) {
  if (waiting) {
    return (
      <div className="flex flex-col gap-4 rounded-3xl bg-background p-5">
        <div className="flex gap-3"><IconTile color="gold"><Clock /></IconTile><p className="min-w-0 flex-1">Wedora đang kiểm tra khoản chuyển của bạn. Mở gói xong là xuất bản được ngay.</p></div>
        <Button asChild size="lg" variant="outline"><Link href={planHref(undefined, weddingId)}>Xem đơn đăng ký</Link></Button>
      </div>
    );
  }
  const amount = target && amountFor(plans, from, target);
  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-background p-5">
      <div className="flex gap-3">
        <IconTile color="gold"><Gem /></IconTile>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{target ? `Thiệp này cần gói ${plans[target].name}` : `Gói ${plans[from].name} chưa đủ cho thiệp này`}</p>
          <p className="mt-1">Bạn đang dùng {reasons.join(" và ")}. {amount ? `Trả một lần ${formatMoney(amount)}, không phí hằng tháng.` : "Hiện chưa có gói cao hơn để đăng ký."}</p>
        </div>
      </div>
      {target && <Button asChild size="lg"><Link href={planHref(target, weddingId)}>Đăng ký gói {plans[target].name}</Link></Button>}
      <p className="text-sm text-muted-foreground">Muốn giữ gói {plans[from].name}, hãy {from === "free" && "dùng mẫu miễn phí và "}giữ tối đa {plans[from].photos} ảnh. Nội dung vẫn còn nguyên.</p>
    </div>
  );
}
