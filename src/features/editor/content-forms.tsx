"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { fullDate, lunarDate } from "@/lib/dates";
import { sampleWedding } from "@/lib/sample-wedding";
import { eventHosts, MAX_EVENTS, MAX_GIFTS, MAX_STORY, sortedEvents, type Person, type WeddingContent, type WeddingEvent } from "@/lib/wedding-view";
import { ChoiceField, TextAreaField, TextField } from "./fields";
import { addItem, newId, patchItem, setContent, useRemoveItem } from "./use-content";

type Props = { content: WeddingContent };
const sides = { groom: "Nhà trai", bride: "Nhà gái" } as const;

const setPerson = (side: keyof typeof sides, patch: Partial<Person>) => setContent((c) => ({ ...c, [side]: { ...c[side], ...patch } }));

export function CoupleForm({ content }: Props) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {(["groom", "bride"] as const).map((side) => {
          const who = side === "groom" ? "chú rể" : "cô dâu";
          return (
            <div key={side} className="flex min-w-0 flex-col gap-4">
              <TextField label={`Tên ${who} trên bìa`} maxLength={30} value={content[side].displayName} onValue={(displayName) => setPerson(side, { displayName })} />
              <TextField label={`Họ tên đầy đủ của ${who}`} maxLength={60} value={content[side].fullName} onValue={(fullName) => setPerson(side, { fullName })} />
            </div>
          );
        })}
      </div>
      <TextField label="Ngày cưới" type="date" value={content.date} onValue={(date) => setContent((c) => ({ ...c, date }))} hint={content.date ? lunarDate(content.date) : "Ngày này hiện trên bìa thiệp."} />
    </>
  );
}

export function FamiliesForm({ content }: Props) {
  return (
    <>
      <ChoiceField label="Bên nào đứng trước" value={content.firstFamily} options={sides} onValue={(firstFamily) => setContent((c) => ({ ...c, firstFamily }))} />
      {(["groom", "bride"] as const).map((side) => {
        const set = (key: keyof Person) => (value: string) => setPerson(side, { [key]: value });
        const p = content[side];
        return (
          <fieldset key={side} className="grid min-w-0 gap-4 sm:grid-cols-2">
            <legend className="mb-3 font-semibold">{sides[side]}</legend>
            <TextField label="Cha" value={p.father} onValue={set("father")} />
            <TextField label="Mẹ" value={p.mother} onValue={set("mother")} />
            <TextField label="Quê quán" value={p.hometown} onValue={set("hometown")} />
            <TextField label="Vai vế" placeholder="Ví dụ: Trưởng nam" value={p.rank} onValue={set("rank")} />
          </fieldset>
        );
      })}
      <p className="text-sm text-muted-foreground">Ô nào để trống thì không hiện trên thiệp.</p>
    </>
  );
}

function EventEditor({ event, onRemove }: { event: WeddingEvent; onRemove: () => void }) {
  const set = (patch: Partial<WeddingEvent>) => patchItem("events", event.id, patch);
  return (
    <div className="flex flex-col gap-4 pt-2 pb-5">
      <TextField label="Tên lễ" maxLength={60} value={event.name} onValue={(name) => set({ name })} />
      <ChoiceField label="Bên tổ chức" value={event.host} options={eventHosts} onValue={(host) => set({ host })} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Ngày" type="date" value={event.date} onValue={(date) => set({ date })} hint={lunarDate(event.date) || undefined} />
        <TextField label="Giờ" type="time" value={event.time} onValue={(time) => set({ time })} />
      </div>
      <TextField label="Địa điểm" placeholder="Ví dụ: Tư gia nhà gái" value={event.venue} onValue={(venue) => set({ venue })} />
      <TextField label="Địa chỉ" maxLength={200} value={event.address} onValue={(address) => set({ address })} hint="Khách dùng địa chỉ này để tìm đường." />
      <Button variant="outline" onClick={onRemove} className="self-start"><Trash2 aria-hidden="true" className="size-5" />Xoá lễ này</Button>
    </div>
  );
}

export function EventsForm({ content }: Props) {
  const removeItem = useRemoveItem();
  const [added, setAdded] = useState("");
  return (
    <>
      <p className="text-muted-foreground">Mọi khách đều thấy các lễ này. Lễ chỉ dành cho người nhà thì không cần ghi.</p>
      <ul className="flex flex-col gap-3">
        {content.events.map((e, i) => (
          <li key={e.id} className="rounded-2xl bg-grouped px-4">
            <details open={e.id === added || undefined}>
              <summary className="flex min-h-16 list-none items-center justify-between gap-3 py-2 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">
                  <span className="block font-semibold wrap-break-word">{e.name || "Lễ chưa có tên"}</span>
                  <span className="block text-sm text-muted-foreground">{[eventHosts[e.host], e.time, fullDate(e.date)].filter(Boolean).join(" · ")}</span>
                </span>
                <span className="font-medium text-primary underline underline-offset-4">Sửa</span>
              </summary>
              <EventEditor event={e} onRemove={() => removeItem("events", e, i, e.name || "một lễ")} />
            </details>
          </li>
        ))}
      </ul>
      {content.events.length < MAX_EVENTS ? (
        <Button
          variant="outline"
          className="self-start"
          onClick={() => {
            const id = newId();
            const last = sortedEvents(content.events).at(-1);
            setAdded(id);
            addItem("events", { id, name: "", host: "both", date: last?.date ?? content.date, time: "", venue: "", address: "" });
          }}
        >
          <Plus aria-hidden="true" className="size-5" />Thêm lễ
        </Button>
      ) : (
        <p className="text-sm text-muted-foreground">Mỗi thiệp có tối đa {MAX_EVENTS} lễ.</p>
      )}
    </>
  );
}

export function RsvpSettingsForm({ content }: Props) {
  return (
    <>
      <p className="text-muted-foreground">Khách chọn lễ sẽ đến và số người ngay trên thiệp, không cần tài khoản.</p>
      <TextField label="Hạn trả lời" type="date" value={content.rsvp.deadline} onValue={(deadline) => setContent((c) => ({ ...c, rsvp: { deadline } }))} hint={content.rsvp.deadline ? `Nhận đến hết ${fullDate(content.rsvp.deadline)}.` : "Để trống thì nhận đến hết ngày cưới."} />
    </>
  );
}

export function InvitationForm({ content }: Props) {
  const set = (invitation: string) => setContent((c) => ({ ...c, invitation }));
  return (
    <>
      <TextAreaField label="Lời mời" value={content.invitation} onValue={set} />
      {!content.invitation.trim() && <Button variant="outline" className="self-start" onClick={() => set(sampleWedding.invitation)}>Dùng lời mời gợi ý</Button>}
    </>
  );
}

export function StoryForm({ content }: Props) {
  const removeItem = useRemoveItem();
  return (
    <>
      <ul className="flex flex-col gap-3">
        {content.story.map((s, i) => (
          <li key={s.id} className="flex flex-col gap-4 rounded-2xl bg-grouped p-4">
            <TextField label="Thời gian" placeholder="Ví dụ: Mùa thu 2021" value={s.when} onValue={(when) => patchItem("story", s.id, { when })} />
            <TextField label="Tiêu đề" value={s.title} onValue={(title) => patchItem("story", s.id, { title })} />
            <TextAreaField label="Nội dung" value={s.text} onValue={(text) => patchItem("story", s.id, { text })} />
            <Button variant="outline" className="self-start" onClick={() => removeItem("story", s, i, "một mốc")}><Trash2 aria-hidden="true" className="size-5" />Xoá mốc này</Button>
          </li>
        ))}
      </ul>
      <Button variant="outline" className="self-start" disabled={content.story.length >= MAX_STORY} onClick={() => addItem("story", { id: newId(), when: "", title: "", text: "" })}><Plus aria-hidden="true" className="size-5" />Thêm mốc thời gian</Button>
    </>
  );
}

export function GiftsForm({ content }: Props) {
  const removeItem = useRemoveItem();
  return (
    <>
      <p className="text-muted-foreground">Khách bấm mới thấy số tài khoản. Hãy kiểm tra kỹ từng số.</p>
      <ul className="flex flex-col gap-3">
        {content.gifts.map((g, i) => (
          <li key={g.id} className="flex flex-col gap-4 rounded-2xl bg-grouped p-4">
            <TextField label="Chủ tài khoản" value={g.owner} onValue={(owner) => patchItem("gifts", g.id, { owner })} />
            <TextField label="Ngân hàng" value={g.bank} onValue={(bank) => patchItem("gifts", g.id, { bank })} />
            <TextField label="Số tài khoản" inputMode="numeric" maxLength={30} value={g.account} onValue={(account) => patchItem("gifts", g.id, { account })} />
            <Button variant="outline" className="self-start" onClick={() => removeItem("gifts", g, i, "một tài khoản")}><Trash2 aria-hidden="true" className="size-5" />Xoá tài khoản này</Button>
          </li>
        ))}
      </ul>
      {content.gifts.length < MAX_GIFTS && (
        <Button variant="outline" className="self-start" onClick={() => addItem("gifts", { id: newId(), owner: "", bank: "", account: "" })}><Plus aria-hidden="true" className="size-5" />Thêm tài khoản</Button>
      )}
    </>
  );
}
