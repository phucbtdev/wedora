"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { MAX_REPORT_NOTE, reasonKeys, reportReasons } from "@/lib/report-reasons";
import { reportInvitation } from "./actions";

const button = "min-h-12 rounded border border-current px-5 font-semibold disabled:opacity-60";

/** Nằm cuối thiệp nên dùng màu của thiệp, không dùng màu Wedora. */
export function ReportForm({ slug }: { slug: string }) {
  const id = useId();
  const [state, setState] = useState<"closed" | "open" | "sent">("closed");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  if (state === "sent") return <p role="status" className="font-semibold">Cảm ơn bạn. Wedora đã nhận báo cáo và sẽ xem lại thiệp này.</p>;
  if (state === "closed") return <button type="button" className="min-h-11 px-3 underline underline-offset-4" onClick={() => setState("open")}>Báo cáo thiệp này</button>;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const reason = String(data.get("reason") ?? "");
    const note = String(data.get("note") ?? "").trim();
    if (!reason) return setError("Hãy chọn một lý do.");
    if (reason === "khac" && !note) return setError("Hãy viết ngắn gọn lý do ở ô bên trên.");
    setError("");
    start(async () => {
      try {
        const result = await reportInvitation({ slug, reason, note });
        if (result.ok) setState("sent");
        else setError(result.message);
      } catch {
        setError("Chưa gửi được. Hãy kiểm tra mạng rồi thử lại.");
      }
    });
  };

  return (
    <form onSubmit={submit} noValidate aria-label="Báo cáo thiệp" className="flex flex-col gap-4 text-left [&_:focus-visible]:outline-current">
      <fieldset className="min-w-0">
        <legend className="mb-1 font-semibold">Thiệp này có vấn đề gì?</legend>
        {reasonKeys.map((key, i) => (
          <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3 py-1.5"><input type="radio" name="reason" value={key} autoFocus={i === 0} className="size-5 shrink-0 accent-current" />{reportReasons[key]}</label>
        ))}
      </fieldset>
      <div>
        <label htmlFor={`${id}-note`} className="mb-1.5 block font-semibold">Nói rõ thêm (không bắt buộc)</label>
        <textarea id={`${id}-note`} name="note" maxLength={MAX_REPORT_NOTE} placeholder="Ví dụ: ảnh bìa là ảnh của tôi" className="min-h-24 w-full rounded border border-current bg-white px-3 py-2.5 text-[17px] text-black" />
        <p className="mt-1.5">Chỉ Wedora đọc được báo cáo, cô dâu chú rể không thấy.</p>
      </div>
      {error && <p role="alert" className="font-semibold">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button disabled={pending} className={button}>{pending ? "Đang gửi…" : "Gửi báo cáo"}</button>
        <button type="button" disabled={pending} className="min-h-12 px-3 underline underline-offset-4" onClick={() => { setState("closed"); setError(""); }}>Không gửi nữa</button>
      </div>
    </form>
  );
}
