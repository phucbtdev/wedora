"use client";

import { Gem } from "lucide-react";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { TextField } from "@/components/fields";
import { Badge } from "@/components/ui/badge";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { GroupedList, GroupedRow, IconTile, rowAction } from "@/components/ui/grouped-list";
import { SwitchRow } from "@/components/ui/switch";
import { perCredit, type Pack } from "@/features/studio/schema";
import { formatMoney } from "@/lib/plans";
import { savePack } from "./studio-actions";

const digits = (s: string) => Number(s.replace(/\D/g, ""));

/** Gói lượt bán cho studio. Chỉ studio đã duyệt thấy giá này. */
export function PackList({ initial }: { initial: Pack[] }) {
  const [packs, setPacks] = useState(initial);
  const [editing, setEditing] = useState(initial[0]);
  const [visit, setVisit] = useState(0);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  return (
    <section aria-labelledby="goi-luot" className="mt-10 lg:max-w-xl">
      <h2 id="goi-luot" className="text-xl font-semibold">Gói lượt cho studio, đại lý</h2>
      <p role="status" className="mt-1 mb-4 text-muted-foreground">{saved ? "Đã lưu gói lượt. Studio thấy giá mới ngay." : "Mỗi lượt là một thiệp. Chỉ studio bạn đã duyệt mới thấy giá."}</p>
      <GroupedList>
        {packs.map((p) => (
          <li key={p.id}>
            <button type="button" aria-haspopup="dialog" aria-label={`Đặt giá ${p.credits} lượt`} className={rowAction} onClick={(e) => { opener.current = e.currentTarget; setEditing(p); setVisit((n) => n + 1); setSaved(false); setOpen(true); }}>
              <GroupedRow icon={<IconTile color="gold"><Gem /></IconTile>} className="py-3">
                <span className="min-w-0 flex-1"><span className="block">{p.credits.toLocaleString("vi-VN")} lượt, {formatMoney(p.price)}</span><span className="block text-sm font-normal text-muted-foreground">{perCredit(p)}</span></span>
                <Badge variant={p.open ? "success" : "warning"}>{p.open ? "Đang bán" : "Chưa bán"}</Badge>
              </GroupedRow>
            </button>
          </li>
        ))}
      </GroupedList>
      <BottomSheet open={open} onClose={() => setOpen(false)} onClosed={() => opener.current?.focus({ preventScroll: true })} title="Gói lượt">
        {editing && <PackForm key={visit} pack={editing} onSaved={(next) => { setPacks(next); setSaved(true); setOpen(false); }} />}
      </BottomSheet>
    </section>
  );
}

function PackForm({ pack, onSaved }: { pack: Pack; onSaved: (packs: Pack[]) => void }) {
  const [form, setForm] = useState({ credits: String(pack.credits), price: String(pack.price), open: pack.open });
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const edit = (change: Partial<typeof form>) => { setError(""); setForm((f) => ({ ...f, ...change })); };
  const next = { credits: digits(form.credits), price: digits(form.price) };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    start(async () => {
      setError("");
      try {
        const result = await savePack({ ...next, id: pack.id, open: form.open });
        if (result.ok) onSaved(result.packs);
        else setError(result.message);
      } catch {
        setError("Chưa lưu được. Hãy kiểm tra mạng rồi thử lại.");
      }
    });
  };
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 rounded-3xl bg-background p-5">
        <TextField label="Số lượt" inputMode="numeric" maxLength={5} value={form.credits} onValue={(credits) => edit({ credits })} />
        <TextField label="Giá cả gói" inputMode="numeric" maxLength={13} value={form.price} hint={next.price > 0 && next.credits > 0 ? `Studio thấy: ${formatMoney(next.price)}, ${perCredit(next)}. Đơn đã tạo giữ giá cũ.` : "Ví dụ: 790000"} onValue={(price) => edit({ price })} />
        <SwitchRow checked={form.open} onChange={(e) => edit({ open: e.target.checked })}>Đang bán</SwitchRow>
      </div>
      {error && <p role="alert" className="rounded-3xl bg-background p-5 font-medium text-destructive">{error}</p>}
      <Button size="lg" disabled={pending}>{pending ? "Đang lưu…" : "Lưu gói lượt"}</Button>
    </form>
  );
}
