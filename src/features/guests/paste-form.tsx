"use client";

import { useRef, useState, type FormEvent } from "react";
import { ChoiceField, TextAreaField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { randomId } from "@/lib/random-id";
import { eventHosts } from "@/lib/wedding-view";
import { addGuests } from "./actions";
import { addressOf } from "./guests";
import { parseGuests } from "./parse-guests";
import type { Guest } from "./schema";
import { useSave } from "@/lib/use-save";

type Props = { weddingId: string; guests: Guest[]; onReload: () => Promise<void>; onDone: () => void };

export function PasteForm({ weddingId, guests: existing, onReload, onDone }: Props) {
  const [text, setText] = useState("");
  const [side, setSide] = useState<"groom" | "bride">("groom");
  // Giữ mã theo dòng qua các lần thử lại; đổi nội dung thì bỏ.
  const ids = useRef<string[]>([]);
  const { pending, error, setError, save } = useSave(onReload);
  const { guests, errors, repeated } = parseGuests(text, side, existing);
  const edit = (change: () => void) => {
    ids.current = [];
    setError("");
    change();
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    if (errors.length > 0) return setError("Hãy sửa các dòng lỗi ở trên trước khi thêm.");
    if (guests.length === 0) return setError(repeated > 0 ? "Mọi khách này đã có trong danh sách." : "Hãy dán danh sách khách vào ô ở trên.");
    save(() => addGuests(weddingId, guests.map((g, i) => ({ ...g, id: (ids.current[i] ??= randomId()) }))), onDone);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-3xl bg-background p-5">
      <p>Mỗi dòng một khách, chỉ cần tên. Nếu chép từ Excel, hãy xếp cột theo thứ tự: <strong className="font-semibold">tên, cách gọi trên thiệp, nhà trai hoặc nhà gái, số người, ghi chú</strong>.</p>
      <TextAreaField label="Danh sách khách" value={text} onValue={(v) => edit(() => setText(v))} maxLength={200_000} placeholder={"Nguyễn Văn Hùng\nTrần Thị Hạnh"} className="[&_textarea]:min-h-36" />
      <ChoiceField label="Dòng không ghi nhà nào là khách của" value={side} options={{ groom: eventHosts.groom, bride: eventHosts.bride }} onValue={(v) => edit(() => setSide(v))} />
      {errors.length > 0 && (
        <div className="rounded-2xl bg-destructive/10 p-4">
          <p className="font-semibold text-destructive">{errors.length} dòng cần sửa</p>
          <ul className="mt-1 max-h-40 overflow-y-auto">{errors.map((e) => <li key={e.line} className="wrap-anywhere">Dòng {e.line}: {e.message}</li>)}</ul>
        </div>
      )}
      {guests.length > 0 && (
        <section aria-label="Xem trước" className="rounded-2xl bg-grouped p-4">
          <p className="font-semibold">Thiệp sẽ ghi “Trân trọng kính mời…”</p>
          <ul tabIndex={0} aria-label="Khách sẽ thêm" className="mt-2 flex max-h-56 flex-col gap-2 overflow-y-auto">
            {guests.map((g, i) => <li key={i} className="wrap-anywhere">{addressOf(g)}<span className="block text-sm text-muted-foreground">{eventHosts[g.side]}, tối đa {g.maxParty} người{g.note && `. Ghi chú: ${g.note}`}</span></li>)}
          </ul>
        </section>
      )}
      {repeated > 0 && <p className="text-muted-foreground">Bỏ qua {repeated} dòng trùng với khách đã có.</p>}
      {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
      <Button size="lg" disabled={pending}>{pending ? "Đang thêm…" : guests.length > 0 ? `Thêm ${guests.length} khách` : "Thêm vào danh sách"}</Button>
    </form>
  );
}
