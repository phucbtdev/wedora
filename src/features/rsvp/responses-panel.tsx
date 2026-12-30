"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { LogoLoader } from "@/components/logo-loader";
import { UndoToast } from "@/components/undo-toast";
import { Button } from "@/components/ui/button";
import { segment, segmentedTrack } from "@/components/ui/segmented";
import { Skeleton } from "@/components/ui/skeleton";
import { WishPanel } from "@/features/wishes/wish-panel";
import { GuestPanel } from "@/features/guests/guest-panel";
import { matchGuests } from "@/features/guests/guests";
import { changeRsvpDeleted, getResponses, type ResponsesResult } from "./actions";
import { signInHref } from "@/lib/sign-in";
import { ResponseList } from "./response-list";
import { ResponsesMenu } from "./responses-menu";
import { ResponsesSummary } from "./responses-summary";
import type { RsvpResponse } from "./schema";
import { eventTotals, toCsv } from "./summary";
import { isNew } from "./is-new";
import { useSeen } from "./use-seen";
import { WeddingPicker } from "./wedding-picker";

const message = {
  unavailable: { text: "Wedora chưa mở phần này.", href: "/tao-thiep", action: "Về trình sửa thiệp" },
  "signed-out": { text: "Hãy đăng nhập để xem khách nào sẽ đến.", href: signInHref("/khach-moi"), action: "Đăng nhập" },
  unpublished: { text: "Bạn chưa xuất bản thiệp nên chưa có ai trả lời. Xuất bản rồi gửi link cho khách, câu trả lời sẽ hiện ở đây.", href: "/tao-thiep", action: "Mở trình sửa thiệp" },
};

const notice = "rounded-3xl bg-background p-5";
const columns = "grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start";

const Title = ({ children }: { children?: ReactNode }) => (
  <div className="mb-4 flex min-h-11 items-center justify-between gap-3 pl-1"><h1 className="text-title font-semibold">Khách mời</h1>{children}</div>
);

export function ResponsesPanel({ weddingId }: { weddingId: string | undefined }) {
  const [data, setData] = useState<ResponsesResult | "loading" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    getResponses(weddingId).then((d) => active && setData(d), () => active && setData("error"));
    return () => { active = false; };
  }, [attempt, weddingId]);
  // Quay lại trang sau một lúc thì lấy câu trả lời mới. Chưa lấy được thì giữ nguyên thứ đang xem.
  useEffect(() => {
    let hiddenAt = 0;
    const onVisibility = () => {
      if (document.hidden) hiddenAt = Date.now();
      else if (Date.now() - hiddenAt > 30_000) getResponses(weddingId).then((d) => d.state === "ready" && setData(d), () => {});
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [weddingId]);
  const reload = () => setAttempt((n) => n + 1);

  if (data === "loading") {
    return (
      <>
        <Title />
        <div role="status" className={columns}><span className="sr-only">Đang tải câu trả lời…</span><LogoLoader /><Skeleton className="h-52 rounded-3xl" /><Skeleton className="h-80 rounded-3xl" /></div>
      </>
    );
  }
  if (data === "error") {
    return (
      <>
        <Title />
        <div role="alert" className={notice}>
          <p>Không tải được câu trả lời. Hãy kiểm tra mạng rồi thử lại.</p>
          <Button className="mt-4" onClick={() => { setData("loading"); reload(); }}>Thử lại</Button>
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
          <Button asChild className="mt-4"><Link href={href}>{action}</Link></Button>
        </div>
      </>
    );
  }
  return <Responses data={data} onReload={reload} onRefresh={() => getResponses(weddingId).then(setData)} onChange={(responses) => setData({ ...data, responses })} />;
}

const Dot = () => <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-warning" />;

type Ready = Extract<ResponsesResult, { state: "ready" }>;

/** Có tin mới thì mở đúng mục có tin. Đã có câu trả lời mà chưa lập danh sách thì xem câu trả lời trước; còn lại thì lập danh sách là việc nên làm. */
function firstTab({ responses, wishes: { wishes }, guests, seenAt }: Ready): "guests" | "answers" | "wishes" {
  if (responses.some((r) => isNew(r.sentAt, seenAt.answers))) return "answers";
  if (wishes.some((w) => isNew(w.createdAt, seenAt.wishes))) return "wishes";
  return guests.length === 0 && responses.length > 0 ? "answers" : "guests";
}

function Responses({ data, onReload, onRefresh, onChange }: { data: Ready; onReload: () => void; /** Tải lại và chờ xong */ onRefresh: () => Promise<void>; onChange: (r: RsvpResponse[]) => void }) {
  const { weddingId, events, guests, invite } = data;
  // Ghép lại ở đây vì khách vừa sửa hay xoá thì câu trả lời phải đổi theo.
  const responses = matchGuests(data.responses, guests);
  const [tab, setTab] = useState(() => firstTab(data));
  const { first, news } = useSeen(weddingId, data.seenAt, { answers: data.responses.map((r) => r.sentAt), wishes: data.wishes.wishes.map((w) => w.createdAt) }, tab === "guests" ? null : tab);
  const waiting = data.wishes.wishes.filter((w) => !w.shown).length;
  const [removed, setRemoved] = useState<RsvpResponse | null>(null);
  const [error, setError] = useState("");

  async function setDeleted(response: RsvpResponse, deleted: boolean) {
    setError("");
    const ok = await changeRsvpDeleted(weddingId, response.id, deleted).catch(() => false);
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
      <Title><ResponsesMenu weddingId={weddingId} onReload={onReload} onDownload={responses.length > 0 ? download : undefined} /></Title>
      <WeddingPicker weddingId={weddingId} />
      <div role="group" aria-label="Phần đang xem" className={`mb-4 md:max-w-[420px] ${segmentedTrack}`}>
        <button type="button" aria-pressed={tab === "guests"} onClick={() => setTab("guests")} className={segment}>Danh sách</button>
        <button type="button" aria-label={`Trả lời (${responses.length})${news.answers ? `, ${news.answers} mới` : ""}`} aria-pressed={tab === "answers"} onClick={() => setTab("answers")} className={segment}>Trả lời ({responses.length}){news.answers > 0 && <Dot />}</button>
        <button type="button" aria-pressed={tab === "wishes"} aria-label={`Lời chúc${news.wishes ? `, ${news.wishes} mới` : ""}${waiting ? `, có ${waiting} lời chưa hiện` : ""}`} onClick={() => setTab("wishes")} className={segment}>
          Lời chúc{(waiting > 0 || news.wishes > 0) && <Dot />}
        </button>
      </div>
      {error && <p role="alert" className="mb-4 rounded-3xl bg-background p-5 font-medium text-destructive">{error}</p>}
      {tab === "wishes" && <WishPanel weddingId={weddingId} {...data.wishes} seenAt={first.wishes} onReload={onRefresh} />}
      {tab === "guests" && <GuestPanel weddingId={weddingId} guests={guests} limit={data.guestLimit} responses={responses} events={events} invite={invite} onReload={onRefresh} />}
      {tab === "answers" && <div className={columns}>
        <ResponsesSummary weddingId={weddingId} responses={responses} totals={eventTotals(events, responses)} />
        {responses.length === 0 ? (
          <div className={notice}>
            <p className="font-semibold">Chưa có khách nào trả lời</p>
            <p className="mt-1 text-muted-foreground">Hãy gửi link thiệp cho khách qua Zalo hoặc Messenger. Câu trả lời sẽ hiện ở đây.</p>
          </div>
        ) : (
          <ResponseList weddingId={weddingId} events={events} responses={responses} guests={guests} seenAt={first.answers} onReload={onRefresh} onDelete={(r) => setDeleted(r, true)} />
        )}
      </div>}
      <UndoToast label={removed ? `Đã xoá câu trả lời của ${removed.guestName}.` : undefined} onUndo={() => removed && setDeleted(removed, false)} onClose={() => setRemoved(null)} />
    </>
  );
}
