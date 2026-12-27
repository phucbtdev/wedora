"use client";

import { useId, useRef, useState, useSyncExternalStore, useTransition, type FormEvent, type ReactNode } from "react";
import { submitRsvp } from "./actions";
import { MAX_PARTY } from "./limits";
import { parseAnswer, randomId, readRaw, saveAnswer, subscribe } from "./saved-answer";
import type { RsvpAnswer } from "./schema";

export type RsvpTarget = { slug: string; weddingId: string };
type EventOption = { id: string; name: string; when: string };
type Props = { events: EventOption[]; buttonClass: string; target?: RsvpTarget };

const field = "w-full min-w-0 rounded border border-current bg-white px-3 text-[17px] text-black";
const outline = "min-h-12 rounded border border-current px-5";

export function RsvpForm({ events, buttonClass, target }: Props) {
  const raw = useSyncExternalStore(subscribe, () => (target ? readRaw(target.weddingId) : null), () => null);
  const saved = parseAnswer(raw);
  const [editing, setEditing] = useState(false);

  if (saved && !editing) {
    const chosen = events.filter((e) => saved.eventIds.includes(e.id));
    return (
      <div role="status" className="flex flex-col items-start gap-3 wrap-break-word [&_:focus-visible]:outline-current">
        <p className="text-xl font-semibold">Cảm ơn {saved.guestName}!</p>
        {saved.attending ? (
          <>
            <p>Hẹn gặp bạn, {saved.partySize} người, tại:</p>
            <ul className="flex flex-col gap-2">{chosen.map((e) => <li key={e.id}><strong className="font-semibold">{e.name}</strong><br />{e.when}</li>)}</ul>
          </>
        ) : (
          <p>Cô dâu, chú rể đã biết bạn không đến được.</p>
        )}
        <button type="button" className={`mt-2 ${outline}`} onClick={() => setEditing(true)}>Sửa câu trả lời</button>
      </div>
    );
  }
  // key: khi có câu trả lời đã lưu thì dựng lại form với nội dung đó.
  return <AnswerForm key={saved?.id ?? "new"} events={events} buttonClass={buttonClass} target={target} saved={saved} onDone={() => setEditing(false)} />;
}

function Choice({ name, value, type = "radio", checked, onChange, children }: { name: string; value: string; type?: "radio" | "checkbox"; checked: boolean; onChange: (checked: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded border border-current px-3 py-2">
      <input type={type} name={name} value={value} checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 shrink-0 accent-current" />
      <span className="min-w-0 wrap-break-word">{children}</span>
    </label>
  );
}

function AnswerForm({ events, buttonClass, target, saved, onDone }: Props & { saved: RsvpAnswer | null; onDone: () => void }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  // Giữ nguyên mã qua các lần thử lại, để mạng chập chờn không tạo hai câu trả lời.
  const pendingId = useRef(saved?.id ?? "");
  const [side, setSide] = useState(saved?.side ?? null);
  const [attending, setAttending] = useState(saved?.attending ?? null);
  const [eventIds, setEventIds] = useState<string[]>(() => {
    const kept = saved?.eventIds.filter((x) => events.some((e) => e.id === x)) ?? [];
    return kept.length === 0 && events.length === 1 ? [events[0]!.id] : kept;
  });
  const [partySize, setPartySize] = useState(Math.max(1, saved?.partySize ?? 1));
  const [error, setError] = useState<{ at: "name" | "side" | "attending" | "events" | "form"; message: string } | null>(null);
  const [pending, start] = useTransition();

  const errorAt = (at: NonNullable<typeof error>["at"]) => error?.at === at && <p id={`${id}-${at}`} role="alert" className="mt-1.5 font-semibold">{error.message}</p>;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const guestName = text("guestName");
    const stop = (at: NonNullable<typeof error>["at"], message: string, name?: string) => {
      setError({ at, message });
      if (name) form.current?.querySelector<HTMLInputElement>(`[name="${name}"]`)?.focus();
    };
    if (!guestName) return stop("name", "Hãy nhập tên của bạn.", "guestName");
    if (!side) return stop("side", "Hãy chọn bạn là khách của nhà nào.", "side");
    if (attending === null) return stop("attending", "Hãy cho biết bạn có đến được không.", "attending");
    if (attending && eventIds.length === 0) return stop("events", "Hãy chọn ít nhất một lễ bạn sẽ đến.", "eventIds");
    setError(null);
    if (!target) return setError({ at: "form", message: "Đây là bản xem thử nên câu trả lời không được gửi đi." });

    pendingId.current ||= randomId();
    const answer: RsvpAnswer = { id: pendingId.current, guestName, side, attending, eventIds: attending ? eventIds : [], partySize, note: text("note") };
    start(async () => {
      try {
        const result = await submitRsvp(target.slug, answer);
        if (!result.ok) return setError({ at: "form", message: result.message });
        saveAnswer(target.weddingId, answer);
        onDone();
      } catch {
        setError({ at: "form", message: "Chưa gửi được. Hãy kiểm tra mạng rồi bấm gửi lại; nội dung vẫn còn đây." });
      }
    });
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="flex flex-col gap-6 [&_:focus-visible]:outline-current">
      <div>
        <label htmlFor={`${id}-guest`} className="mb-1.5 block font-semibold">Tên của bạn</label>
        <input id={`${id}-guest`} name="guestName" defaultValue={saved?.guestName} maxLength={80} autoComplete="name" aria-invalid={error?.at === "name" || undefined} aria-describedby={error?.at === "name" ? `${id}-name` : undefined} className={`${field} h-12`} />
        {errorAt("name")}
      </div>
      <fieldset className="min-w-0">
        <legend className="mb-1.5 font-semibold">Bạn là khách của</legend>
        <div className="grid grid-cols-2 gap-2.5">
          <Choice name="side" value="groom" checked={side === "groom"} onChange={() => setSide("groom")}>Nhà trai</Choice>
          <Choice name="side" value="bride" checked={side === "bride"} onChange={() => setSide("bride")}>Nhà gái</Choice>
        </div>
        {errorAt("side")}
      </fieldset>
      <fieldset className="min-w-0">
        <legend className="mb-1.5 font-semibold">Bạn có đến được không?</legend>
        <div className="grid grid-cols-2 gap-2.5">
          <Choice name="attending" value="yes" checked={attending === true} onChange={() => setAttending(true)}>Sẽ đến</Choice>
          <Choice name="attending" value="no" checked={attending === false} onChange={() => setAttending(false)}>Không đến được</Choice>
        </div>
        {errorAt("attending")}
      </fieldset>
      {attending && (
        <>
          {events.length > 1 && (
            <fieldset className="min-w-0">
              <legend className="mb-1.5 font-semibold">Bạn sẽ đến lễ nào?</legend>
              <div className="flex flex-col gap-2.5">
                {events.map((e) => (
                  <Choice key={e.id} type="checkbox" name="eventIds" value={e.id} checked={eventIds.includes(e.id)} onChange={(on) => setEventIds((ids) => (on ? [...ids, e.id] : ids.filter((x) => x !== e.id)))}>
                    <span className="font-semibold">{e.name}</span><br />{e.when}
                  </Choice>
                ))}
              </div>
              {errorAt("events")}
            </fieldset>
          )}
          <div role="group" aria-labelledby={`${id}-party`}>
            <p id={`${id}-party`} className="mb-1.5 font-semibold">Số người đến, tính cả bạn</p>
            <div className="flex items-center gap-4">
              <button type="button" aria-label="Bớt một người" disabled={partySize <= 1} onClick={() => setPartySize((n) => n - 1)} className="size-12 rounded border border-current text-2xl disabled:opacity-40">−</button>
              <output className="min-w-10 text-center text-2xl font-semibold">{partySize}</output>
              <button type="button" aria-label="Thêm một người" disabled={partySize >= MAX_PARTY} onClick={() => setPartySize((n) => n + 1)} className="size-12 rounded border border-current text-2xl disabled:opacity-40">+</button>
            </div>
          </div>
        </>
      )}
      <div>
        <label htmlFor={`${id}-note`} className="mb-1.5 block font-semibold">Ghi chú (không bắt buộc)</label>
        <textarea id={`${id}-note`} name="note" defaultValue={saved?.note} maxLength={300} placeholder="Ví dụ: hai người ăn chay" className={`${field} min-h-24 py-2.5`} />
      </div>
      <div className="flex flex-wrap gap-3">
        <button disabled={pending} className={`min-h-12 rounded px-6 font-semibold disabled:opacity-60 ${buttonClass}`}>{pending ? "Đang gửi…" : "Gửi câu trả lời"}</button>
        {saved && <button type="button" className={outline} onClick={onDone}>Giữ câu trả lời cũ</button>}
      </div>
      {errorAt("form")}
    </form>
  );
}
