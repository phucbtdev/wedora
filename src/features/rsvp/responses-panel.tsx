"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { changeRsvpDeleted, getResponses, type ResponsesResult } from "./actions";
import { ResponseList } from "./response-list";
import { ResponsesMenu } from "./responses-menu";
import { ResponsesSummary } from "./responses-summary";
import type { RsvpResponse } from "./schema";
import { eventTotals, toCsv } from "./summary";

const message = {
  unavailable: { text: "Wedora chưa mở phần này.", href: "/tao-thiep", action: "Về trình sửa thiệp" },
  "signed-out": { text: "Hãy đăng nhập để xem khách nào sẽ đến.", href: "/dang-nhap", action: "Đăng nhập" },
  unpublished: { text: "Bạn chưa xuất bản thiệp nên chưa có ai trả lời. Xuất bản rồi gửi link cho khách, câu trả lời sẽ hiện ở đây.", href: "/tao-thiep", action: "Mở trình sửa thiệp" },
};

const notice = "rounded-3xl bg-background p-5";
const columns = "grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start";

const Title = ({ children }: { children?: ReactNode }) => (
  <div className="mb-4 flex min-h-11 items-center justify-between gap-3 pl-1"><h1 className="text-title font-semibold">Khách mời</h1>{children}</div>
);

export function ResponsesPanel() {
  const [data, setData] = useState<ResponsesResult | "loading" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    getResponses().then((d) => active && setData(d), () => active && setData("error"));
    return () => { active = false; };
  }, [attempt]);
  const reload = () => setAttempt((n) => n + 1);

  if (data === "loading") {
    return (
      <>
        <Title />
        <div role="status" className={columns}><span className="sr-only">Đang tải câu trả lời…</span><Skeleton className="h-52 rounded-3xl" /><Skeleton className="h-80 rounded-3xl" /></div>
      </>
    );
  }
  if (data === "error") {
    return (
      <>
        <Title />
        <div role="alert" className={notice}>
          <p>Không tải được câu trả lời. Hãy kiểm tra mạng rồi thử lại.</p>
          <Button className="mt-4 rounded-full" onClick={() => { setData("loading"); reload(); }}>Thử lại</Button>
        </div>
      </>
    );
  }
  if (data.state !== "ready") {
    const { text, href, action } = message[data.state];
    return (
      <>
        <Title />
        <div className={notice}>
          <p className="max-w-lg">{text}</p>
          <Button asChild className="mt-4 rounded-full"><Link href={href}>{action}</Link></Button>
        </div>
      </>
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

  return (
    <>
      <Title><ResponsesMenu onReload={onReload} onDownload={responses.length > 0 ? download : undefined} /></Title>
      {error && <p role="alert" className="mb-4 rounded-3xl bg-background p-5 font-medium text-destructive">{error}</p>}
      <div className={columns}>
        <ResponsesSummary responses={responses} totals={eventTotals(events, responses)} />
        {responses.length === 0 ? (
          <div className={notice}>
            <p className="font-semibold">Chưa có khách nào trả lời</p>
            <p className="mt-1 text-muted-foreground">Hãy gửi link thiệp cho khách qua Zalo hoặc Messenger. Câu trả lời sẽ hiện ở đây.</p>
          </div>
        ) : (
          <ResponseList events={events} responses={responses} onDelete={(r) => setDeleted(r, true)} />
        )}
      </div>
      <div role="status" className="fixed inset-x-4 bottom-28 z-30 md:bottom-6 mx-auto w-fit max-w-[calc(100%-32px)]">
        {removed && (
          <div className="flex items-center gap-2 rounded-3xl bg-foreground py-1 pr-2 pl-5 text-background shadow-lg">
            <p className="min-w-0 wrap-break-word">Đã xoá câu trả lời của {removed.guestName}.</p>
            <button type="button" className="min-h-11 shrink-0 px-3 font-semibold underline underline-offset-4" onClick={() => setDeleted(removed, false)}>Hoàn tác</button>
            <button type="button" className="min-h-11 shrink-0 px-3" onClick={() => setRemoved(null)}>Đóng</button>
          </div>
        )}
      </div>
    </>
  );
}
