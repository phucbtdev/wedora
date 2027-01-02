"use client";

import { FilePen, MailOpen, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type MouseEvent } from "react";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ActionRow, GroupedList, rowAction } from "@/components/ui/grouped-list";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { LocalDraft } from "@/features/editor/switch-draft";
import { setAccount } from "@/features/publish/account-store";
import type { SignedInAccount } from "@/features/publish/avatar";
import { planForMore, planHref } from "@/lib/plans";
import { canCreate, usageOf, withoutWedding, withWedding, type PublishedWedding } from "@/features/publish/weddings";
import { arrange, DRAFTS, groups, manageHref, matches, readView, sorts, type Group, type Sort } from "./filters";
import { WeddingActions } from "./wedding-actions";
import { WeddingTable } from "./wedding-table";

// Bản nháp nằm trong trình duyệt và cần cả phần kiểm tra nội dung, nên tải riêng.
const drafts = () => import("@/features/editor/switch-draft");
const FAILED = "Chưa mở được thiệp. Hãy kiểm tra mạng rồi thử lại; bản nháp trên máy vẫn còn.";
const chip = "flex min-h-11 items-center gap-1.5 rounded-full glass-control px-4 font-medium max-sm:px-3 hover:brightness-95 aria-[current]:bg-none aria-[current]:bg-primary aria-[current]:font-semibold aria-[current]:text-primary-foreground";

export function ManagePanel({ account }: { account: SignedInAccount }) {
  const router = useRouter();
  const view = readView(useSearchParams());
  // Từ khoá không đưa lên URL, vì là tên người thật và URL nằm trong log máy chủ.
  const [q, setQ] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  // Giữ riêng thiệp đang xem, để tấm trượt không trống trơn lúc đang đóng sau khi xoá.
  const [shown, setShown] = useState<PublishedWedding | null>(null);
  const [deleted, setDeleted] = useState("");
  const [local, setLocal] = useState<LocalDraft[]>([]);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const { weddings, billing } = account;
  const usage = usageOf(account);
  const more = canCreate(account) || billing.studio ? null : planForMore(billing.plans, billing.plan);
  const { items, total, page, pages } = arrange(weddings, view, q);
  const foundDrafts = local.filter((d) => !q.trim() || matches(d, q));
  const inDrafts = view.group === DRAFTS;
  const count = (g: Group) => (g === DRAFTS ? local.length : weddings.filter(groups[g].test).length);

  useEffect(() => {
    let active = true;
    // Không đọc được bản nháp trên máy thì chỉ thiếu nhóm này, danh sách thiệp vẫn dùng được.
    drafts().then((d) => d.listNewDrafts()).then((list) => active && setLocal(list), () => {});
    return () => { active = false; };
  }, []);

  /** Chuyển bản nháp xong mới sang trình sửa, để không thoáng thấy thiệp cũ. */
  const edit = (task: (d: Awaited<ReturnType<typeof drafts>>) => Promise<string>) =>
    start(async () => {
      setError("");
      const failed = await drafts().then(task).catch(() => FAILED);
      if (failed) return setError(failed);
      router.push("/tao-thiep");
    });
  const editPublished = (w: PublishedWedding) => edit((d) => d.openPublishedDraft(w.weddingId));
  const show = (w: PublishedWedding) => (e: MouseEvent<HTMLButtonElement>) => {
    opener.current = e.currentTarget;
    setError("");
    setDeleted("");
    setShown(w);
    setOpen(true);
  };
  const type = (value: string) => {
    setQ(value);
    // Từ khoá mới thì xem lại từ trang đầu.
    if (view.page) router.replace(manageHref(view), { scroll: false });
  };
  const reset = () => {
    setQ("");
    if (search.current) search.current.value = "";
    router.replace("/quan-ly-thiep", { scroll: false });
  };
  const alert = error && <p role="alert" className="rounded-3xl bg-background p-5 font-medium text-destructive">{error}</p>;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 pl-1">
        <h1 className="whitespace-nowrap text-title font-semibold">Quản lý thiệp</h1>
        {canCreate(account) && <Button size="lg" className="max-sm:px-4" disabled={pending} onClick={() => edit((d) => d.startNewDraft())}><Plus aria-hidden="true" className="size-5 max-[389px]:hidden" /><span>Tạo thiệp<span className="max-sm:sr-only"> mới</span></span></Button>}
      </div>
      {(usage || more) && (
        <p className="flex flex-wrap items-center gap-x-3 px-1">
          <span>{usage || `Gói ${billing.plans[billing.plan].name} tạo được một thiệp`}{usage && !billing.studio && ` của gói ${billing.plans[billing.plan].name}`}.</span>
          {billing.studio && <Link href="/studio" className="flex min-h-11 items-center font-medium text-primary underline underline-offset-4">Mua thêm lượt</Link>}
          {more && <Link href={planHref(more)} className="flex min-h-11 items-center font-medium text-primary underline underline-offset-4">Nâng lên {billing.plans[more].name} để có {billing.plans[more].weddings} thiệp</Link>}
        </p>
      )}
      {!open && alert}
      {deleted && <p role="status" className="px-1 font-medium">Đã xoá thiệp {deleted}.</p>}

      <div className="lg:max-w-md">
        <Label htmlFor="tim-thiep" className="pl-1">Tìm thiệp</Label>
        {/* Để trình duyệt tự giữ chữ đang gõ, cho bộ gõ tiếng Việt không mất dấu. */}
        <Input ref={search} id="tim-thiep" type="search" maxLength={200} autoComplete="off" placeholder="Ví dụ: ngoc tien, hoặc dán link" onChange={(e) => type(e.target.value)} className="mt-1.5" />
      </div>

      <nav aria-label="Lọc thiệp">
        <ul className="flex flex-wrap gap-2">
          {([...Object.keys(groups), ...(local.length > 0 || inDrafts ? [DRAFTS] : [])] as Group[]).map((g) => (
            <li key={g}><Link href={manageHref({ ...view, group: g })} replace scroll={false} aria-current={g === view.group ? "true" : undefined} className={chip}>{g === DRAFTS ? "Bản nháp" : groups[g].label}<span className="tabular-nums">{count(g)}</span></Link></li>
          ))}
        </ul>
      </nav>

      <section aria-label="Danh sách thiệp">
        {(inDrafts ? foundDrafts.length : total) === 0 ? (
          <Nothing first={weddings.length === 0 && !inDrafts} onReset={reset} />
        ) : inDrafts ? (
          <>
            <p className="mb-3 px-1 text-muted-foreground">Bản nháp chưa xuất bản chỉ có trên máy này.</p>
            <GroupedList>
              {foundDrafts.map((d) => (
                <li key={d.key}><button type="button" disabled={pending} className={rowAction} onClick={() => edit((s) => s.openNewDraft(d.key))}><ActionRow color="gold" icon={<FilePen />} chevron><span className="wrap-anywhere">{d.couple}</span></ActionRow></button></li>
              ))}
            </GroupedList>
          </>
        ) : (
          <>
            <div className="mb-2 flex min-h-11 items-center justify-between gap-3 pl-1">
              <p role="status" className="shrink-0 text-muted-foreground">{total} thiệp{pages > 1 && `, trang ${page}/${pages}`}</p>
              {/* Máy tính sắp xếp bằng cách bấm tên cột. */}
              <select aria-label="Sắp xếp" value={view.sort} onChange={(e) => { const sort = e.target.value as Sort; router.replace(manageHref({ ...view, sort, down: sorts[sort].down }), { scroll: false }); }} className="h-11 min-w-0 rounded-full bg-transparent px-2 text-right text-base font-medium text-primary lg:hidden">
                <option value="cap-nhat">Mới cập nhật</option><option value="ten">Tên A đến Z</option><option value="ngay-cuoi">Ngày cưới sớm nhất</option><option value="tra-loi">Nhiều trả lời nhất</option>
              </select>
            </div>
            <WeddingTable items={items} view={view} pending={pending} onOpen={show} onEdit={editPublished} />
            <div className="mt-6 empty:hidden"><Pagination page={page} pages={pages} label="Các trang thiệp" href={(n) => manageHref(view, n)} /></div>
          </>
        )}
      </section>

      <WeddingActions
        wedding={shown}
        last={weddings.length === 1}
        open={open}
        pending={pending}
        alert={alert}
        onClose={() => setOpen(false)}
        onClosed={() => opener.current?.focus({ preventScroll: true })}
        onEdit={editPublished}
        onChange={(next) => { setShown(next); setAccount(withWedding(account, next)); }}
        onDeleted={(w) => { setOpen(false); setDeleted(w.couple); setAccount(withoutWedding(account, w.weddingId)); }}
      />
    </div>
  );
}

const Nothing = ({ first, onReset }: { first: boolean; onReset: () => void }) => (
  <Empty>
    <EmptyMedia>{first ? <MailOpen /> : <Search />}</EmptyMedia>
    <EmptyTitle>{first ? "Chưa có thiệp nào" : "Không tìm thấy thiệp"}</EmptyTitle>
    <EmptyDescription>{first ? "Hãy tạo và xuất bản thiệp đầu tiên, thiệp sẽ hiện ở đây." : "Hãy thử từ khoá khác hoặc bỏ bộ lọc."}</EmptyDescription>
    {!first && <Button variant="outline" onClick={onReset}>Bỏ tìm và lọc</Button>}
  </Empty>
);
