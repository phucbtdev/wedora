"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LogoLoader } from "@/components/logo-loader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { reloadAccount } from "@/features/publish/account-store";
import { GoogleSignIn } from "@/features/publish/google-sign-in";
import { amountFor, paidPlanIds, planHref, type PaidPlanId, type Plans } from "@/lib/plans";
import { changeOrder, getPlanState, registerPlan, type PlanResult, type PlanState } from "./actions";
import { ActivePlan } from "./active-plan";
import { PaymentCard, WaitingCard } from "./payment-card";
import { PlanChoice } from "./plan-choice";
import { useOrderWatch } from "./use-order-watch";

type Ready = Extract<PlanState, { state: "ready" }>;
type Props = { plans: Plans; wanted?: PaidPlanId; weddingId?: string };

const block = "rounded-3xl bg-background p-5";
const NETWORK_ERROR = "Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.";

export function PlanPanel({ plans, wanted, weddingId }: Props) {
  const [plan, setPlan] = useState<PlanState | "loading" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getPlanState(weddingId).then((p) => active && setPlan(p), () => active && setPlan("error"));
    return () => { active = false; };
  }, [weddingId, attempt]);

  if (plan === "loading") return <div role="status"><span className="sr-only">Đang xem gói của bạn…</span><LogoLoader /><Skeleton className="h-96 rounded-4xl" /></div>;
  if (plan === "error") {
    return (
      <div role="alert" className={block}>
        <p>{NETWORK_ERROR}</p>
        <Button variant="outline" className="mt-3" onClick={() => { setPlan("loading"); setAttempt((n) => n + 1); }}>Thử lại</Button>
      </div>
    );
  }
  if (plan.state === "unavailable") return <p className={block}>Wedora chưa mở đăng ký gói. Bạn vẫn tạo và xem thử thiệp được.</p>;
  if (plan.state === "admin") {
    return (
      <div className={`flex flex-col gap-4 ${block}`}>
        <p>Tài khoản quản trị dùng được mọi mẫu và không cần đăng ký gói.</p>
        <Button asChild size="lg"><Link href="/quan-tri/goi">Quản lý gói và đơn</Link></Button>
      </div>
    );
  }
  if (plan.state === "studio") {
    return (
      <div className={`flex flex-col gap-4 ${block}`}>
        <p>Tài khoản studio mua lượt tạo thiệp, không cần mua gói. Mỗi lượt là một thiệp đủ quyền như gói {plans.full.name}.</p>
        <Button asChild size="lg"><Link href="/studio">Xem số lượt</Link></Button>
      </div>
    );
  }
  if (plan.state === "signed-out") {
    return <PlanChoice plans={plans} from="free" wanted={wanted}>{(chosen) => <GoogleSignIn next={planHref(chosen)} />}</PlanChoice>;
  }
  return <SignedIn plans={plans} wanted={wanted} plan={plan as Ready} onChange={(next) => { setPlan(next); reloadAccount(); }} onReload={() => setAttempt((n) => n + 1)} />;
}

function SignedIn({ plans, wanted, plan, onChange, onReload }: { plans: Plans; wanted?: PaidPlanId; plan: Ready; onChange: (p: PlanState) => void; onReload: () => void }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const { order, weddingId } = plan;
  // Tải lại cả tài khoản, để hộp xuất bản biết gói vừa mở.
  useOrderWatch(plan.auto ? order : null, () => { onReload(); reloadAccount(); });

  const run = async (task: () => Promise<PlanResult>) => {
    setPending(true);
    setError("");
    try {
      const result = await task();
      if (result.ok) onChange(result.plan);
      else setError(result.message);
    } catch {
      setError(NETWORK_ERROR);
    }
    setPending(false);
  };

  const upgradable = paidPlanIds.some((id) => amountFor(plans, plan.plan, id) !== null);
  return (
    <div className="flex flex-col gap-5">
      {plan.plan !== "free" && <ActivePlan name={plans[plan.plan].name} weddings={plans[plan.plan].weddings} plan={plan} quiet={order?.status === "pending" || order?.status === "reported"} onHideCredit={(hideCredit) => onChange({ ...plan, hideCredit })} />}
      {order?.status === "pending" ? (
        <PaymentCard key={order.id} name={plans[order.plan].name} order={order} auto={plan.auto} payment={plan.payment} pending={pending} onReported={() => run(() => changeOrder(weddingId, order.id, "reported"))} onCancel={() => run(() => changeOrder(weddingId, order.id, "cancelled"))} />
      ) : order?.status === "reported" ? (
        <WaitingCard name={plans[order.plan].name} order={order} auto={plan.auto} onReload={onReload} />
      ) : (
        <>
          {order?.status === "rejected" && <p className={block}>Đơn <strong className="font-semibold">{order.code}</strong> đã bị huỷ vì Wedora chưa thấy khoản chuyển. Nếu bạn đã chuyển tiền, hãy nhắn Wedora kèm mã này; đừng chuyển lần nữa.</p>}
          {upgradable && (
            <PlanChoice plans={plans} from={plan.plan} wanted={wanted}>
              {(chosen) => <Button size="lg" variant={plan.plan === "free" ? "default" : "outline"} className="w-full" disabled={pending} onClick={() => run(() => registerPlan(weddingId, chosen))}>{pending ? "Đang đăng ký…" : plan.plan === "free" ? "Đăng ký và xem cách chuyển tiền" : "Nâng gói"}</Button>}
            </PlanChoice>
          )}
          {!upgradable && plan.plan === "free" && <p className={block}>Wedora đang tạm ngưng nhận đăng ký gói. Bạn vẫn xuất bản được bằng mẫu miễn phí.</p>}
        </>
      )}
      {error && <p role="alert" className={`font-medium text-destructive ${block}`}>{error}</p>}
    </div>
  );
}
