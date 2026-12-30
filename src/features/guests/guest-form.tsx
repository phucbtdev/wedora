"use client";

import { useRef, useState, type FormEvent } from "react";
import { ChoiceField, TextAreaField, TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { MAX_PARTY } from "@/features/rsvp/limits";
import { randomId } from "@/lib/random-id";
import { eventHosts } from "@/lib/wedding-view";
import { addGuests, editGuest } from "./actions";
import { addressOf } from "./guests";
import type { Guest, GuestInput } from "./schema";
import { useSave } from "@/lib/use-save";

type Props = { weddingId: string; /** Bỏ trống khi thêm khách mới */ guest?: Guest; onReload: () => Promise<void>; onDone?: () => void };

export function GuestForm({ weddingId, guest, onReload, onDone }: Props) {
  const [name, setName] = useState(guest?.name ?? "");
  const [salutation, setSalutation] = useState(guest?.salutation ?? "");
  const [side, setSide] = useState(guest?.side ?? "groom");
  const [maxParty, setMaxParty] = useState(String(guest?.maxParty ?? 2));
  const [note, setNote] = useState(guest?.note ?? "");
  const [added, setAdded] = useState("");
  // Giữ nguyên mã qua các lần thử lại, để mạng chập chờn không thêm khách hai lần.
  const id = useRef(guest?.id ?? "");
  const form = useRef<HTMLFormElement>(null);
  const { pending, error, setError, save } = useSave(onReload);

  function submit(e: FormEvent) {
    e.preventDefault();
    setAdded("");
    const size = Number(maxParty);
    if (!name.trim()) return setError("Hãy nhập tên khách.");
    if (!Number.isInteger(size) || size < 1 || size > MAX_PARTY) return setError(`Số người là số từ 1 đến ${MAX_PARTY}.`);
    id.current ||= randomId();
    const input: GuestInput = { id: id.current, name: name.trim(), salutation: salutation.trim(), side, maxParty: size, note: note.trim() };
    save(
      () => (guest ? editGuest(weddingId, input) : addGuests(weddingId, [input])),
      () => {
        if (guest) return onDone?.();
        // Để form mở và giữ bên đang chọn, vì thường thêm nhiều người liền nhau.
        id.current = "";
        setAdded(addressOf(input));
        setName("");
        setSalutation("");
        setNote("");
        form.current?.querySelector("input")?.focus();
      },
    );
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-3xl bg-background p-5">
      <TextField label="Tên khách" value={name} onValue={setName} maxLength={80} placeholder="Ví dụ: Nguyễn Văn Hùng" />
      <TextField label="Cách gọi trên thiệp (không bắt buộc)" value={salutation} onValue={setSalutation} maxLength={80} placeholder="Ví dụ: Bác Hùng và gia đình" hint={`Thiệp ghi: Trân trọng kính mời ${salutation.trim() || name.trim() || "…"}`} />
      <ChoiceField label="Khách của" value={side} options={{ groom: eventHosts.groom, bride: eventHosts.bride }} onValue={setSide} />
      <TextField label="Số người tối đa" value={maxParty} onValue={setMaxParty} inputMode="numeric" maxLength={2} hint="Tính cả khách. Khách không chọn được nhiều hơn số này." />
      <TextAreaField label="Ghi chú riêng (không bắt buộc)" value={note} onValue={(v) => setNote(v.replace(/\s*\n\s*/g, " "))} maxLength={300} hint="Chỉ bạn thấy, không hiện trên thiệp." className="[&_textarea]:min-h-20" />
      {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
      <Button size="lg" disabled={pending}>{pending ? "Đang lưu…" : guest ? "Lưu thay đổi" : "Thêm khách"}</Button>
      <p role="status" className="font-medium text-success empty:hidden">{added && `Đã thêm ${added}.`}</p>
    </form>
  );
}
