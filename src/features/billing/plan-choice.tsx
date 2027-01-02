"use client";

import { useState, type ReactNode } from "react";
import { ChoiceField } from "@/components/fields";
import { amountFor, formatMoney, featuresOf, paidPlanIds, type PaidPlanId, type PlanId, type Plans } from "@/lib/plans";
import { FeatureList } from "@/components/feature-list";

type Props = { plans: Plans; from: PlanId; wanted?: PaidPlanId; /** Nút đi tiếp với gói đang chọn */ children: (chosen: PaidPlanId) => ReactNode };

/** Chọn gói và xem ngay giá, quyền lợi. Chỉ hiện gói đang bán và cao hơn gói hiện có. */
export function PlanChoice({ plans, from, wanted, children }: Props) {
  const options = paidPlanIds.flatMap((id) => {
    const amount = amountFor(plans, from, id);
    return amount === null ? [] : [{ id, amount }];
  });
  const [picked, setPicked] = useState(wanted);
  const chosen = options.find((o) => o.id === picked) ?? options[0];
  if (!chosen) return <p className="rounded-3xl bg-background p-5">Wedora đang tạm ngưng nhận đăng ký gói. Bạn vẫn xuất bản được bằng mẫu miễn phí.</p>;
  return (
    <section aria-label={from === "free" ? "Chọn gói" : "Nâng gói"} className="flex flex-col gap-4">
      {options.length > 1 && <ChoiceField label="Chọn gói" value={chosen.id} options={Object.fromEntries(options.map((o) => [o.id, plans[o.id].name])) as Record<PaidPlanId, string>} onValue={setPicked} />}
      {/* Đã có gói thì phần nâng cấp chỉ là gợi ý, không lấn át gói đang mở ở trên. */}
      <div className={`rounded-4xl p-6 ${from === "free" ? "bg-primary text-primary-foreground" : "bg-background"}`}>
        <h2 className="font-semibold">{from === "free" ? plans[chosen.id].name : `Nâng lên ${plans[chosen.id].name}`}</h2>
        <p className="text-display font-semibold">{from !== "free" && "+"}{formatMoney(chosen.amount)}</p>
        <p>{from === "free" ? plans[chosen.id].weddings > 1 ? `Trả một lần, dùng cho ${plans[chosen.id].weddings} thiệp.` : "Trả một lần cho một thiệp." : `Đã trừ tiền gói ${plans[from].name} bạn đang có.`}</p>
        {plans[chosen.id].note && <p>{plans[chosen.id].note}</p>}
        <FeatureList features={featuresOf(plans, chosen.id)} className="mt-5" />
      </div>
      {children(chosen.id)}
      <p className="px-4 text-center text-sm text-muted-foreground">Bạn chuyển khoản cho Wedora. Gói mở sau khi Wedora kiểm tra và thấy tiền.</p>
    </section>
  );
}
