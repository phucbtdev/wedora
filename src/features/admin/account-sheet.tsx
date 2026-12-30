"use client";

import { CalendarPlus, Clock, Heart, Lock, LockOpen, Mail, ShieldCheck, ShieldOff, UserCheck, UserX, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { ActionRow, DetailRow, GroupedList, rowAction } from "@/components/ui/grouped-list";
import { formatDateTime } from "@/lib/dates";
import { refusal, type AccountChange } from "./account-filters";
import { AccountBadge, accountName, lastSeen } from "./account-list";
import type { AccountItem } from "./accounts-repository";
import { changeAccount } from "./actions";
import { Confirm } from "@/components/confirm";
import { weddingsHref } from "./filters";

type Props = { account: AccountItem | null; open: boolean; onClose: () => void; /** Trả con trỏ về nút vừa bấm */ onClosed: () => void; onChanged: (account: AccountItem) => void; onDeleted: (account: AccountItem) => void };

export function AccountSheet({ account: a, open, onClose, onClosed, onChanged, onDeleted }: Props) {
  if (!a) return null;
  return (
    <BottomSheet open={open} onClose={onClose} onClosed={onClosed} title={accountName(a)}>
      <GroupedList>
        <DetailRow color="green" icon={<UserCheck />} label="Trạng thái"><AccountBadge account={a} /></DetailRow>
        <DetailRow color="blue" icon={<Mail />} label="Email">{a.email}</DetailRow>
        <DetailRow color="gray" icon={<CalendarPlus />} label="Tạo lúc">{formatDateTime(a.createdAt)}</DetailRow>
        <DetailRow color="gray" icon={<Clock />} label="Đăng nhập">{lastSeen(a)}</DetailRow>
      </GroupedList>
      {a.weddings > 0 && <GroupedList><li><Link href={weddingsHref({ q: a.email, status: "tat-ca", page: 1 })} className={rowAction}><ActionRow color="rose" icon={<Heart />} chevron>Xem {a.weddings} đám cưới</ActionRow></Link></li></GroupedList>}
      {a.self ? <p className="px-1 text-sm text-muted-foreground">{refusal("lock", a)}</p> : <Changes key={a.id} account={a} onChanged={onChanged} onDeleted={onDeleted} />}
    </BottomSheet>
  );
}

const changes: Record<AccountChange, { label: string; doing: string; icon: LucideIcon; color: "green" | "red" | "plum" | "gray"; risky?: boolean; ask: string; effect: string }> = {
  lock: { label: "Khoá tài khoản", doing: "Đang khoá…", icon: Lock, color: "red", risky: true, ask: "Khoá tài khoản này?", effect: "Người này không đăng nhập và không sửa thiệp được nữa. Thiệp đã gửi vẫn mở và khách vẫn trả lời được. Mở khoá lúc nào cũng được." },
  unlock: { label: "Mở khoá tài khoản", doing: "Đang mở khoá…", icon: LockOpen, color: "green", ask: "Mở khoá tài khoản này?", effect: "Người này đăng nhập và sửa thiệp lại được như trước." },
  grant: { label: "Cấp quyền quản trị", doing: "Đang cấp quyền…", icon: ShieldCheck, color: "plum", ask: "Cấp quyền quản trị?", effect: "Người này xem được mọi đám cưới và email, khoá được tài khoản khác và cấp quyền cho người khác. Chỉ cấp cho người bạn tin." },
  delete: { label: "Xoá tài khoản", doing: "Đang xoá…", icon: UserX, color: "red", risky: true, ask: "Xoá hẳn tài khoản này?", effect: "Thiệp, ảnh, đường link, danh sách khách, câu trả lời và lời chúc đều mất, không lấy lại được. Chỉ xoá khi chính chủ yêu cầu; muốn chặn người vi phạm thì hãy khoá." },
  revoke: { label: "Bỏ quyền quản trị", doing: "Đang bỏ quyền…", icon: ShieldOff, color: "gray", risky: true, ask: "Bỏ quyền quản trị?", effect: "Người này trở lại tài khoản thường: không vào được trang quản trị và không tạo thêm được thiệp. Thiệp đã có vẫn còn." },
};

function Changes({ account, onChanged, onDeleted }: { account: AccountItem } & Pick<Props, "onChanged" | "onDeleted">) {
  const [asking, setAsking] = useState<AccountChange | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const possible = ([account.admin ? "revoke" : "grant", account.locked ? "unlock" : "lock", "delete"] as const).filter((c) => !refusal(c, account));

  const run = (change: AccountChange) =>
    start(async () => {
      setError("");
      try {
        const result = await changeAccount({ id: account.id, change });
        if (!result) return setError("Phiên quản trị đã hết. Hãy tải lại trang.");
        if (!result.ok) return setError(result.message);
        if (!result.item) return onDeleted(account);
        onChanged(result.item);
        setAsking(null);
      } catch {
        setError("Chưa đổi được. Hãy kiểm tra mạng rồi thử lại.");
      }
    });

  if (!asking) {
    return (
      <GroupedList>
        {possible.map((c) => {
          const { label, icon: Icon, color } = changes[c];
          return <li key={c}><button type="button" className={rowAction} onClick={() => setAsking(c)}><ActionRow color={color} icon={<Icon />}>{label}</ActionRow></button></li>;
        })}
      </GroupedList>
    );
  }
  const { effect, ...text } = changes[asking];
  return (
    <Confirm {...text} pending={pending} error={error} onCancel={() => { setAsking(null); setError(""); }} onConfirm={() => run(asking)}>
      <p>{effect}</p>
      {asking === "delete" && <p className="wrap-anywhere">Sẽ xoá {account.email} cùng {account.weddings} đám cưới.</p>}
    </Confirm>
  );
}
