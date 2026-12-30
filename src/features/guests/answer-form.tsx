"use client";

import { useState, type FormEvent } from "react";
import { ChoiceField, TextAreaField, TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { MAX_PARTY } from "@/features/rsvp/limits";
import type { RsvpResponse } from "@/features/rsvp/schema";
import { answerForGuest } from "./actions";
import type { Guest } from "./schema";
import { useSave } from "@/lib/use-save";

type Props = { weddingId: string; guest: Guest; response: RsvpResponse | undefined; events: { id: string; name: string }[]; onReload: () => Promise<void>; onDone: () => void };

/** Cặp đôi ghi giúp khách trả lời qua điện thoại hoặc gặp trực tiếp. */
export function AnswerForm({ weddingId, guest, response, events, onReload, onDone }: Props) {
  const [attending, setAttending] = useState<"yes" | "no">(response?.attending === false ? "no" : "yes");
  const [eventIds, setEventIds] = useState(() => {
    const kept = response?.eventIds.filter((id) => events.some((e) => e.id === id)) ?? [];
    return kept.length === 0 && events.length === 1 ? [events[0]!.id] : kept;
  });
  const [partySize, setPartySize] = useState(String(response?.partySize || guest.maxParty));
  const [note, setNote] = useState(response?.note ?? "");
  const { pending, error, setError, save } = useSave(onReload);

  function submit(e: FormEvent) {
    e.preventDefault();
    const coming = attending === "yes";
    const size = Number(partySize);
    if (coming && eventIds.length === 0) return setError("Hãy chọn ít nhất một lễ khách sẽ đến.");
    if (coming && (!Number.isInteger(size) || size < 1 || size > MAX_PARTY)) return setError(`Số người là số từ 1 đến ${MAX_PARTY}.`);
    save(() => answerForGuest(weddingId, guest.id, { attending: coming, eventIds: coming ? eventIds : [], partySize: coming ? size : 1, note: note.trim() }), onDone);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-3xl bg-background p-5">
      <ChoiceField label="Khách trả lời" value={attending} options={{ yes: "Sẽ đến", no: "Báo bận" }} onValue={setAttending} />
      {attending === "yes" && (
        <>
          <fieldset className="min-w-0">
            <legend className="text-sm font-medium">Đến lễ nào</legend>
            {events.map((e) => (
              <label key={e.id} className="flex min-h-12 cursor-pointer items-center gap-3">
                <input type="checkbox" className="size-5 shrink-0 accent-primary" checked={eventIds.includes(e.id)} onChange={(x) => setEventIds((ids) => (x.target.checked ? [...ids, e.id] : ids.filter((id) => id !== e.id)))} />
                <span className="min-w-0 wrap-anywhere">{e.name}</span>
              </label>
            ))}
          </fieldset>
          <TextField label="Số người đến" value={partySize} onValue={setPartySize} inputMode="numeric" maxLength={2} />
        </>
      )}
      <TextAreaField label="Ghi chú (không bắt buộc)" value={note} onValue={setNote} maxLength={300} hint="Khách mở link riêng sẽ thấy ghi chú này." className="[&_textarea]:min-h-20" />
      {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
      <Button size="lg" disabled={pending}>{pending ? "Đang lưu…" : "Lưu câu trả lời"}</Button>
    </form>
  );
}
