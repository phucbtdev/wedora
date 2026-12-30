"use client";

import { useId, useRef, useState, useTransition, type FormEvent } from "react";
import { saveGuestName, useGuestName } from "@/lib/guest-name";
import { randomId } from "@/lib/random-id";
import { moreWishes, sendWish } from "./actions";
import { MAX_AUTHOR, MAX_WISH, type PublicWish } from "./limits";

/** `guest` có khi mở bằng link riêng: đã biết tên nên không hỏi. */
export type WishTarget = { slug: string; weddingId: string; guest?: { code: string; name: string } };
type Props = { first: PublicWish[]; more: boolean; target?: WishTarget; buttonClass: string; lineClass: string; nameClass: string };

const field = "w-full min-w-0 rounded border border-current bg-white px-3 text-[17px] text-black";
const outline = "min-h-12 rounded border border-current px-5";

/** Sổ lưu bút trên thiệp: ô viết lời chúc và những lời cặp đôi đã cho hiện. */
export function WishBoard({ first, more: firstMore, target, buttonClass, lineClass, nameClass }: Props) {
  const [wishes, setWishes] = useState(first);
  const [more, setMore] = useState(firstMore);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const add = (next: PublicWish[]) => setWishes((old) => [...old, ...next.filter((w) => !old.some((o) => o.id === w.id))]);

  const load = () =>
    start(async () => {
      setError("");
      try {
        const page = await moreWishes(target?.slug, wishes.length);
        add(page.wishes);
        setMore(page.more);
      } catch {
        setError("Chưa tải được. Hãy kiểm tra mạng rồi thử lại.");
      }
    });

  return (
    <div className="[&_:focus-visible]:outline-current">
      <WishForm target={target} buttonClass={buttonClass} onShown={(wish) => setWishes((old) => [wish, ...old.filter((w) => w.id !== wish.id)])} />
      {wishes.length > 0 && (
        <ul aria-label="Lời chúc đã nhận" className="mt-8">
          {wishes.map((w) => (
            <li key={w.id} className={`border-t py-5 ${lineClass}`}>
              <p className="whitespace-pre-line wrap-anywhere">{w.message}</p>
              <p className={`mt-2 text-xl leading-tight wrap-anywhere ${nameClass}`}>{w.author}</p>
            </li>
          ))}
        </ul>
      )}
      {more && <button type="button" disabled={pending} onClick={load} className={`${outline} w-full disabled:opacity-60`}>{pending ? "Đang tải…" : "Xem thêm lời chúc"}</button>}
      {error && <p role="alert" className="mt-3 font-semibold">{error}</p>}
    </div>
  );
}

function WishForm({ target, buttonClass, onShown }: { target?: WishTarget; buttonClass: string; onShown: (wish: PublicWish) => void }) {
  const id = useId();
  const written = useGuestName(target && !target.guest ? target.weddingId : undefined);
  // Giữ nguyên mã qua các lần thử lại, để mạng chập chờn không tạo hai lời chúc.
  const wishId = useRef("");
  const [sent, setSent] = useState<{ shown: boolean } | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-start gap-3">
        <p className="text-xl font-semibold">Cảm ơn lời chúc của bạn!</p>
        <p>{sent.shown ? "Lời chúc đã hiện ở bên dưới." : "Lời chúc sẽ hiện trên thiệp sau khi cô dâu, chú rể xem."}</p>
        <button type="button" className={outline} onClick={() => setSent(null)}>Viết thêm lời chúc</button>
      </div>
    );
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const author = target?.guest?.name ?? text("author");
    const message = text("message");
    const missing = !author ? "author" : !message ? "message" : "";
    if (missing) {
      setError(missing === "author" ? "Hãy nhập tên của bạn." : "Hãy viết lời chúc.");
      return form.querySelector<HTMLElement>(`[name="${missing}"]`)?.focus();
    }
    setError("");
    if (!target) return setError("Đây là bản xem thử nên lời chúc không được gửi đi.");
    wishId.current ||= randomId();
    start(async () => {
      try {
        const result = await sendWish(target.slug, target.guest?.code ?? null, { id: wishId.current, author, message });
        if (!result.ok) return setError(result.message);
        wishId.current = "";
        if (!target.guest) saveGuestName(target.weddingId, author);
        if (result.shown) onShown(result.wish);
        setSent({ shown: result.shown });
      } catch {
        setError("Chưa gửi được. Hãy kiểm tra mạng rồi bấm gửi lại; nội dung vẫn còn đây.");
      }
    });
  }

  return (
    <form onSubmit={submit} noValidate aria-label="Gửi lời chúc" className="flex flex-col gap-4">
      {!target?.guest && (
        <div>
          <label htmlFor={`${id}-author`} className="mb-1.5 block font-semibold">Tên người chúc</label>
          <input key={written} id={`${id}-author`} name="author" defaultValue={written} maxLength={MAX_AUTHOR} autoComplete="name" className={`${field} h-12`} />
        </div>
      )}
      <div>
        <label htmlFor={`${id}-message`} className="mb-1.5 block font-semibold">Lời chúc</label>
        <textarea id={`${id}-message`} name="message" maxLength={MAX_WISH} placeholder="Ví dụ: Chúc hai bạn trăm năm hạnh phúc" aria-describedby={`${id}-hint`} className={`${field} min-h-28 py-2.5`} />
        <p id={`${id}-hint`} className="mt-1.5 text-base">{target?.guest ? `Lời chúc hiện trên thiệp với tên ${target.guest.name}.` : "Lời chúc và tên của bạn sẽ hiện trên thiệp."}</p>
      </div>
      {error && <p role="alert" className="font-semibold">{error}</p>}
      <button disabled={pending} className={`min-h-12 self-start rounded px-6 font-semibold disabled:opacity-60 ${buttonClass}`}>{pending ? "Đang gửi…" : "Gửi lời chúc"}</button>
    </form>
  );
}
