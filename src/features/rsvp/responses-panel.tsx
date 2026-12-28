"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { changeRsvpDeleted, getResponses, type ResponsesResult } from "./actions";
import { ResponseList } from "./response-list";
import type { RsvpResponse } from "./schema";
import { eventTotals, toCsv } from "./summary";

const message = {
  unavailable: { text: "Wedora chưa mở phần này.", href: "/tao-thiep", action: "Về trình sửa thiệp" },
  "signed-out": { text: "Hãy đăng nhập để xem khách nào sẽ đến.", href: "/dang-nhap", action: "Đăng nhập" },
  unpublished: { text: "Bạn chưa xuất bản thiệp nên chưa có ai trả lời. Xuất bản rồi gửi link cho khách, câu trả lời sẽ hiện ở đây.", href: "/tao-thiep", action: "Mở trình sửa thiệp" },
};

export function ResponsesPanel() {
  const [data, setData] = useState<ResponsesResult | "loading" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    getResponses().then((d) => active && setData(d), () => active && setData("error"));
    return () => { active = false; };
  }, [attempt]);
  const reload = () => setAttempt((n) => n + 1);

  if (data === "loading") return <p role="status" className="mt-6">Đang tải câu trả lời…</p>;
  if (data === "error") {
    return (
      <div role="alert" className="mt-6">
        <p>Không tải được câu trả lời. Hãy kiểm tra mạng rồi thử lại.</p>
        <Button className="mt-4" onClick={() => { setData("loading"); reload(); }}>Thử lại</Button>
      </div>
    );
  }
  if (data.state !== "ready") {
    const { text, href, action } = message[data.state];
    return (
      <div className="mt-6">
        <p className="max-w-lg">{text}</p>
        <Button asChild className="mt-4"><Link href={href}>{action}</Link></Button>
      </div>
    );
  }
  return <Responses data={data} onReload={reload} onChange={(responses) => setData({ ...data, responses })} />;
}

type Ready = Extract<ResponsesResult, { state: "ready" }>;

function Responses({ data, onReload, onChange }: { data: Ready; onReload: () => void; onChange: (r: RsvpResponse[]) => void }) {
  const { events, responses } = data;
  const [removed, setRemoved] = useState<RsvpResponse | null>(null);
  const [error, setError] = useState("");

  async function setDeleted(response: RsvpResponse, deleted: boolean) {
    setError("");
    const ok = await changeRsvpDeleted(response.id, deleted).catch(() => false);
    if (!ok) return setError(`Chưa ${deleted ? "xoá" : "khôi phục"} được câu trả lời của ${response.guestName}. Hãy tải lại trang rồi thử lại.`);
    onChange(deleted ? responses.filter((r) => r.id !== response.id) : [...responses, response].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    setRemoved(deleted ? response : null);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([toCsv(events, responses)], { type: "text/csv;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: "khach-tra-loi.csv" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const totals = eventTotals(events, responses);
  const declined = responses.filter((r) => !r.attending).length;

  return (
    <>
      <p className="mt-2 text-muted-foreground">{responses.length} câu trả lời, trong đó {declined} người báo không đến được.</p>
      <section aria-label="Số người đến từng lễ" className="mt-6">
        <ul className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
          {totals.map((t) => (
            <li key={t.id} className="rounded-xl border border-border p-4">
              <h2 className="font-semibold wrap-break-word">{t.name}</h2>
              <p className="mt-1"><span className="text-title font-semibold">{t.total}</span> người</p>
              <p className="text-sm text-muted-foreground">Nhà trai {t.groom}, nhà gái {t.bride}</p>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button variant="outline" onClick={onReload}>Tải câu trả lời mới</Button>
        {responses.length > 0 && <Button variant="outline" onClick={download}>Tải file cho Excel</Button>}
        <Button asChild variant="outline"><Link href="/tao-thiep">Sửa thiệp</Link></Button>
      </div>
      {error && <p role="alert" className="mt-4 font-medium text-destructive">{error}</p>}
      {responses.length === 0 ? (
        <div className="mt-8">
          <p>Chưa có khách nào trả lời. Hãy gửi link thiệp cho khách qua Zalo hoặc Messenger.</p>
          <Button asChild className="mt-4"><Link href={`/${data.slug}`}>Xem thiệp</Link></Button>
        </div>
      ) : (
        <ResponseList events={events} responses={responses} onDelete={(r) => setDeleted(r, true)} />
      )}
      <div role="status" className="fixed inset-x-4 bottom-4 z-30 mx-auto w-fit max-w-[calc(100%-32px)]">
        {removed && (
          <div className="flex items-center gap-2 rounded-lg bg-foreground py-1 pr-1 pl-4 text-background shadow-lg">
            <p className="min-w-0 wrap-break-word">Đã xoá câu trả lời của {removed.guestName}.</p>
            <button type="button" className="min-h-11 shrink-0 px-3 font-semibold underline underline-offset-4" onClick={() => setDeleted(removed, false)}>Hoàn tác</button>
            <button type="button" className="min-h-11 shrink-0 px-3" onClick={() => setRemoved(null)}>Đóng</button>
          </div>
        )}
      </div>
    </>
  );
}
