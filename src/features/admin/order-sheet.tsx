"use client";

import { CircleCheck, CircleX, Clock, ExternalLink, Gem, Heart, Mail, Rocket, Send, Undo2 } from "lucide-react";
import { useId, useState, useTransition, type ReactNode } from "react";
import { Confirm } from "@/components/confirm";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { ActionRow, DetailRow, GroupedList, rowAction } from "@/components/ui/grouped-list";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/dates";
import { formatMoney } from "@/lib/plans";
import { AdminData } from "./admin-data";
import { changeOrderAsAdmin, listOwnWeddings } from "./order-actions";
import type { OrderChange } from "./order-filters";
import { OrderBadge, orderMoney } from "./orders-panel";
import type { OrderItem } from "./orders-repository";

type Props = { order: OrderItem; open: boolean; onClose: () => void; /** Trả con trỏ về nút vừa bấm */ onClosed: () => void; onChanged: (o: OrderItem) => void };
type Step = "confirm" | "reject" | "refund" | "handOver" | null;

export function OrderSheet({ order: o, open, onClose, onClosed, onChanged }: Props) {
  const [step, setStep] = useState<Step>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const ask = (next: Step) => { setError(""); setStep(next); };
  const run = (change: OrderChange, after?: () => Promise<unknown>) =>
    start(async () => {
      setError("");
      try {
        const result = await changeOrderAsAdmin(change);
        if (!result.ok) return setError(result.message);
        await after?.();
        onChanged(result.order);
        setStep(null);
      } catch {
        setError("Chưa làm được. Hãy kiểm tra mạng rồi thử lại.");
      }
    });
  const dialog = { pending, error, onCancel: () => ask(null) };
  const money = formatMoney(o.amount);
  const { credits } = o;
  const unlock = credits ? "cộng lượt" : "mở gói";
  const takeBack = credits ? "Thu hồi lượt" : "Thu hồi gói";
  const waitingForUs = o.status === "paid" && o.plan === "assisted" && !o.handedOverAt;

  // Việc cần làm đứng ngay sau thông tin đơn, để trên điện thoại không phải cuộn mới thấy.
  const row = (next: Step, icon: ReactNode, text: string, color: "green" | "red" | "plum" = "plum") => <li><button type="button" className={rowAction} onClick={() => ask(next)}><ActionRow color={color} icon={icon}>{text}</ActionRow></button></li>;
  return (
    <BottomSheet open={open} onClose={onClose} onClosed={onClosed} title={o.code}>
      <GroupedList>
        <DetailRow color="green" icon={<Rocket />} label="Trạng thái"><OrderBadge status={o.status} /></DetailRow>
        <DetailRow color="gold" icon={<Gem />} label={credits ? "Mua" : "Gói"}>{o.planName}, {orderMoney(o)}</DetailRow>
        <DetailRow color="blue" icon={<Mail />} label="Email">{o.email || "Tài khoản đã xoá"}</DetailRow>
        {!credits && <DetailRow color="rose" icon={<Heart />} label="Thiệp">{o.gone ? "Đã bị xoá" : o.couple || "Chưa xuất bản"}</DetailRow>}
      </GroupedList>
      {step === "confirm" ? (
        <Confirm ask={`Đã nhận đủ ${money}?`} label={`Đã nhận tiền, ${unlock}`} doing="Đang xử lý…" {...dialog} onConfirm={() => run({ id: o.id, change: "confirm" })}>
          <p>Hãy mở sao kê và so cả hai: số tiền <strong className="font-semibold">{money}</strong> và nội dung <strong className="font-semibold">{o.code}</strong>. {credits ? `Studio có thêm ${credits} lượt` : `Khách dùng được gói ${o.planName}`} ngay sau khi bạn bấm.</p>
        </Confirm>
      ) : step === "reject" ? (
        <Confirm ask="Huỷ đơn này?" label="Huỷ đơn" doing="Đang huỷ…" risky {...dialog} onConfirm={() => run({ id: o.id, change: "reject" })}>
          <p>Chỉ huỷ khi sao kê không có khoản chuyển này. Khách sẽ thấy đơn bị huỷ và lời nhắn liên hệ Wedora. Tìm thấy tiền sau đó thì vẫn {unlock} được từ đơn này.</p>
        </Confirm>
      ) : step === "refund" ? (
        <Confirm ask={o.amount > 0 ? `${takeBack} sau khi trả tiền?` : `${takeBack} đã tặng?`} label={takeBack} doing="Đang thu hồi…" risky {...dialog} onConfirm={() => run({ id: o.id, change: "refund" })}>
          <p>{o.amount > 0 && `Wedora không tự chuyển tiền: bạn phải tự chuyển trả ${money} cho khách. `}{credits ? `Studio bị trừ ${credits} lượt. ` : "Thiệp trở về gói trước. "}Thiệp đã xuất bản vẫn mở, khách mời không bị ảnh hưởng.</p>
        </Confirm>
      ) : step === "handOver" ? (
        <AdminData load={listOwnWeddings} input={undefined} loading={<Skeleton className="h-56 rounded-3xl" />}>
          {(weddings) => <HandOver email={o.email} weddings={weddings} {...dialog} onConfirm={(weddingId) => run({ id: o.id, change: "handOver", weddingId }, () => import("@/features/editor/switch-draft").then((d) => d.forgetWedding(weddingId)).catch((e: unknown) => console.error("Không dọn được bản nháp của thiệp đã bàn giao", e)))} />}
        </AdminData>
      ) : (
        <GroupedList>
          {o.status !== "paid" && o.status !== "refunded" && !o.gone && row("confirm", <CircleCheck />, `Đã nhận tiền, ${unlock}`, "green")}
          {waitingForUs && row("handOver", <Send />, "Bàn giao thiệp cho khách")}
          {o.slug && o.couple && <li><a href={`/${o.slug}`} target="_blank" rel="noreferrer" className={rowAction}><ActionRow color="rose" icon={<ExternalLink />} chevron>Xem thiệp</ActionRow></a></li>}
          {(o.status === "pending" || o.status === "reported") && row("reject", <CircleX />, "Không thấy tiền, huỷ đơn", "red")}
          {o.status === "paid" && row("refund", <Undo2 />, takeBack, "red")}
        </GroupedList>
      )}
      <GroupedList>
        <DetailRow color="gray" icon={<Clock />} label="Đăng ký">{formatDateTime(o.createdAt)}</DetailRow>
        {o.reportedAt && <DetailRow color="gray" icon={<Clock />} label="Báo đã chuyển">{formatDateTime(o.reportedAt)}</DetailRow>}
        {o.closedAt && <DetailRow color="gray" icon={<Clock />} label={o.auto && o.status === "paid" ? "Tự mở qua SePay" : "Xử lý"}>{formatDateTime(o.closedAt)}</DetailRow>}
        {o.handedOverAt && <DetailRow color="gray" icon={<Send />} label="Bàn giao thiệp">{formatDateTime(o.handedOverAt)}</DetailRow>}
      </GroupedList>
    </BottomSheet>
  );
}

type HandOverProps = { email: string; weddings: { weddingId: string; couple: string; slug: string }[]; pending: boolean; error: string; onCancel: () => void; onConfirm: (weddingId: string) => void };

/** Quản trị dựng thiệp trong tài khoản của mình rồi chuyển cả thiệp, ảnh, khách mời sang tài khoản của khách. */
function HandOver({ email, weddings, onConfirm, ...dialog }: HandOverProps) {
  const id = useId();
  const [chosen, setChosen] = useState("");
  if (weddings.length === 0) {
    return (
      <div className="flex flex-col gap-3 rounded-3xl bg-background p-5">
        <p>Bạn chưa có thiệp nào để bàn giao. Hãy dựng và xuất bản thiệp của khách trong tài khoản này trước, nhập luôn danh sách khách mời, rồi quay lại đây.</p>
        <Button variant="outline" size="lg" onClick={dialog.onCancel}>Quay lại</Button>
      </div>
    );
  }
  return (
    <Confirm ask="Bàn giao thiệp cho khách" label="Bàn giao thiệp" doing="Đang bàn giao…" {...dialog} onConfirm={() => chosen && onConfirm(chosen)}>
      <Label htmlFor={id}>Thiệp bạn đã dựng</Label>
      <select id={id} value={chosen} onChange={(e) => setChosen(e.target.value)} className="h-12 w-full min-w-0 rounded-2xl border border-input bg-background px-4 text-base">
        <option value="">Chọn một thiệp</option>
        {weddings.map((w) => <option key={w.weddingId} value={w.weddingId}>{w.couple} (/{w.slug})</option>)}
      </select>
      <p>{chosen ? <>Thiệp, ảnh, đường link và danh sách khách sẽ chuyển sang tài khoản <strong className="font-semibold wrap-anywhere">{email}</strong>. Sau đó bạn không sửa được thiệp này nữa.</> : "Chọn đúng thiệp của khách này, vì chuyển rồi bạn không tự lấy lại được."}</p>
    </Confirm>
  );
}
