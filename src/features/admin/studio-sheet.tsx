"use client";

import { CircleCheck, CircleX, Clock, ExternalLink, Gem, Heart, Mail, MapPin, MessageSquareText, PauseCircle, Phone, Receipt, UserCheck } from "lucide-react";
import Link from "next/link";
import { useState, useTransition, type ReactNode } from "react";
import { Confirm } from "@/components/confirm";
import { TextField } from "@/components/fields";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { ActionRow, DetailRow, GroupedList, rowAction } from "@/components/ui/grouped-list";
import { formatDateTime } from "@/lib/dates";
import { ordersHref } from "./order-filters";
import { changeStudio } from "./studio-actions";
import type { StudioChange } from "./studio-filters";
import { StudioBadge } from "./studios-panel";
import type { StudioItem } from "./studios-repository";

type Props = { studio: StudioItem; open: boolean; onClose: () => void; /** Trả con trỏ về nút vừa bấm */ onClosed: () => void; onChanged: (s: StudioItem) => void };

export function StudioSheet({ studio: s, open, onClose, onClosed, onChanged }: Props) {
  const [step, setStep] = useState<StudioChange["change"] | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const ask = (next: typeof step) => { setError(""); setText(""); setStep(next); };
  const run = (change: object) =>
    start(async () => {
      setError("");
      try {
        const result = await changeStudio({ id: s.id, change: step, ...change });
        if (!result.ok) return setError(result.message);
        onChanged(result.studio);
        setStep(null);
      } catch {
        setError("Chưa làm được. Hãy kiểm tra mạng rồi thử lại.");
      }
    });
  const dialog = { pending, error, onCancel: () => ask(null) };
  const reason = <TextField label="Lý do" maxLength={200} value={text} hint="Studio đọc được câu này." onValue={setText} />;
  const row = (next: typeof step, icon: ReactNode, label: string, color: "green" | "red" | "gold") => <li><button type="button" className={rowAction} onClick={() => ask(next)}><ActionRow color={color} icon={icon}>{label}</ActionRow></button></li>;
  return (
    <BottomSheet open={open} onClose={onClose} onClosed={onClosed} title={s.name}>
      <GroupedList>
        <DetailRow color="green" icon={<UserCheck />} label="Trạng thái"><StudioBadge status={s.status} /></DetailRow>
        {s.reason && <DetailRow color="red" icon={<MessageSquareText />} label="Lý do">{s.reason}</DetailRow>}
        <DetailRow color="gold" icon={<Gem />} label="Còn lại">{s.credits.toLocaleString("vi-VN")} lượt</DetailRow>
        <DetailRow color="rose" icon={<Heart />} label="Đã làm">{s.made.toLocaleString("vi-VN")} thiệp</DetailRow>
      </GroupedList>
      {step === "approved" ? (
        <Confirm ask={s.status === "suspended" ? "Mở lại studio này?" : "Duyệt studio này?"} label={s.status === "suspended" ? "Mở lại studio" : "Duyệt studio"} doing="Đang lưu…" {...dialog} onConfirm={() => run({})}>
          <p>Studio thấy giá theo lượt và mua được ngay. Mỗi thiệp họ xuất bản trừ một lượt.</p>
        </Confirm>
      ) : step === "rejected" ? (
        <Confirm ask="Chưa duyệt studio này?" label="Gửi lý do, chưa duyệt" doing="Đang lưu…" risky {...dialog} onConfirm={() => run({ reason: text })}>{reason}<p>Họ sửa thông tin rồi gửi lại được.</p></Confirm>
      ) : step === "suspended" ? (
        <Confirm ask="Tạm dừng studio này?" label="Tạm dừng studio" doing="Đang lưu…" risky {...dialog} onConfirm={() => run({ reason: text })}>{reason}<p>Họ không mua lượt và không tạo thêm thiệp bằng lượt được nữa. Thiệp đã tạo vẫn mở, số lượt còn lại vẫn giữ.</p></Confirm>
      ) : step === "credits" ? (
        <Confirm ask="Tặng lượt cho studio này?" label="Tặng lượt" doing="Đang tặng…" {...dialog} onConfirm={() => run({ credits: Number(text.replace(/\D/g, "")) })}><TextField label="Số lượt tặng" inputMode="numeric" maxLength={5} value={text} hint="Ghi thành đơn 0đ ở mục Đơn, thu hồi được khi chưa dùng." onValue={setText} /></Confirm>
      ) : (
        <GroupedList>
          {s.status !== "approved" && row("approved", <CircleCheck />, s.status === "suspended" ? "Mở lại studio" : "Duyệt studio", "green")}
          {s.status === "approved" && row("credits", <Gem />, "Tặng lượt", "gold")}
          <li><a href={`tel:${s.phone}`} className={rowAction}><ActionRow color="green" icon={<Phone />} chevron>Gọi {s.phone}</ActionRow></a></li>
          {s.href && <li><a href={s.href} target="_blank" rel="noopener noreferrer nofollow" className={rowAction}><ActionRow color="blue" icon={<ExternalLink />} chevron><span className="wrap-anywhere">{s.link}</span></ActionRow></a></li>}
          {s.email && s.status !== "pending" && <li><Link href={ordersHref({ q: s.email, view: "tat-ca", page: 1 })} className={rowAction}><ActionRow color="gold" icon={<Receipt />} chevron>Xem đơn của studio</ActionRow></Link></li>}
          {s.status === "pending" && row("rejected", <CircleX />, "Chưa duyệt", "red")}
          {s.status === "approved" && row("suspended", <PauseCircle />, "Tạm dừng studio", "red")}
        </GroupedList>
      )}
      <GroupedList>
        <DetailRow color="blue" icon={<Mail />} label="Email">{s.email}</DetailRow>
        <DetailRow color="gray" icon={<MapPin />} label="Khu vực">{s.area}</DetailRow>
        {s.link && !s.href && <DetailRow color="gray" icon={<ExternalLink />} label="Trang web">{s.link}</DetailRow>}
        <DetailRow color="gray" icon={<Clock />} label="Đăng ký">{formatDateTime(s.createdAt)}</DetailRow>
      </GroupedList>
    </BottomSheet>
  );
}
