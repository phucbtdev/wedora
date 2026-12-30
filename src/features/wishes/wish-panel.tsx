"use client";

import { Eye, EyeOff, MessageCircleHeart, Trash2 } from "lucide-react";
import { useState } from "react";
import { UndoToast } from "@/components/undo-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { segment, segmentedTrack } from "@/components/ui/segmented";
import { SwitchRow } from "@/components/ui/switch";
import { formatDateTime } from "@/lib/dates";
import { useSave } from "@/lib/use-save";
import { changeWish } from "./actions";
import type { Wish } from "./limits";

const PAGE = 30;
type Props = { weddingId: string; wishes: Wish[]; auto: boolean; /** Phần lời chúc có trên thiệp */ open: boolean; /** Gửi sau mốc này là mới */ seenAt: string; onReload: () => Promise<void> };

export function WishPanel({ weddingId, wishes, auto, open, seenAt, onReload }: Props) {
  const waiting = wishes.filter((w) => !w.shown);
  // Còn lời chờ duyệt thì mở nhóm đó trước, vì đó là việc cần làm.
  const [shown, setShown] = useState(waiting.length === 0 && wishes.length > 0);
  const [limit, setLimit] = useState(PAGE);
  const [removed, setRemoved] = useState<Wish | null>(null);
  const { pending, error, save } = useSave(onReload);
  const list = wishes.filter((w) => w.shown === shown);
  const show = (ids: string[], value: boolean) => save(() => changeWish(weddingId, { type: "shown", ids, value }));
  const setDeleted = (wish: Wish, value: boolean) => save(() => changeWish(weddingId, { type: "deleted", id: wish.id, value }), () => setRemoved(value ? wish : null));

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start">
        <div className="rounded-3xl bg-background px-5 pt-5 pb-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-muted-foreground">Lời chúc</p>
              <p className="text-xl font-medium"><span className="text-display font-semibold">{wishes.length}</span> lời</p>
            </div>
            <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-3xl bg-primary/10 text-primary"><MessageCircleHeart className="size-8" /></span>
          </div>
          <p className="mt-1 text-muted-foreground">{waiting.length} chưa hiện, {wishes.length - waiting.length} đang hiện trên thiệp</p>
          {!open && <p className="mt-3">Phần lời chúc đang ẩn trên thiệp nên khách chưa viết và đọc được. Hãy bật lại ở mục Lời chúc trong trình sửa rồi cập nhật thiệp.</p>}
          {/* Chỉ duyệt những lời đang thấy ở đây, không duyệt lời vừa gửi đến mà bạn chưa đọc. */}
          {waiting.length > 1 && <Button size="lg" className="mt-4 w-full" disabled={pending} onClick={() => show(waiting.map((w) => w.id), true)}><Eye aria-hidden="true" className="size-5" />Hiện cả {waiting.length} lời chúc</Button>}
          <div className="mt-2">
            <SwitchRow checked={auto} disabled={pending} onChange={(e) => { const value = e.target.checked; save(() => changeWish(weddingId, { type: "auto", value })); }}>Tự hiện lời chúc mới</SwitchRow>
            <p className="pb-2 text-sm text-muted-foreground">{auto ? "Đang bật. Ai có link cũng viết được và mọi khách thấy ngay, bạn vẫn ẩn hoặc xoá được sau." : "Đang tắt. Lời chúc chỉ hiện sau khi bạn duyệt."}</p>
          </div>
          {error && <p role="alert" className="pb-2 font-medium text-destructive">{error}</p>}
        </div>
        {wishes.length === 0 ? (
          <div className="rounded-3xl bg-background p-5">
            <p className="font-semibold">Chưa có lời chúc nào</p>
            <p className="mt-1 text-muted-foreground">Khách viết lời chúc ở gần cuối thiệp. Hãy gửi link thiệp cho khách, lời chúc sẽ đến đây trước.</p>
          </div>
        ) : (
          <section aria-label="Danh sách lời chúc">
            <div role="group" aria-label="Lọc lời chúc" className={`mb-3 ${segmentedTrack}`}>
              {[false, true].map((value) => (
                <button key={String(value)} type="button" aria-pressed={shown === value} onClick={() => { setShown(value); setLimit(PAGE); }} className={segment}>
                  {value ? `Đang hiện (${wishes.length - waiting.length})` : `Chưa hiện (${waiting.length})`}
                </button>
              ))}
            </div>
            {list.length === 0 ? (
              <p className="rounded-3xl bg-background p-5 text-muted-foreground">{shown ? "Chưa có lời chúc nào hiện trên thiệp." : "Bạn đã duyệt hết lời chúc."}</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {list.slice(0, limit).map((w) => (
                  <li key={w.id} className="rounded-3xl bg-background p-5">
                    <p className="flex flex-wrap items-center gap-x-2 font-semibold wrap-anywhere">{w.author}{w.createdAt > seenAt && <Badge className="bg-primary/10 text-primary">Mới</Badge>}</p>
                    <p className="text-sm text-muted-foreground">{formatDateTime(w.createdAt)}</p>
                    <p className="mt-2 whitespace-pre-line wrap-anywhere">{w.message}</p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <Button variant="outline" disabled={pending} aria-label={`${w.shown ? "Ẩn khỏi thiệp" : "Hiện trên thiệp"}: lời chúc của ${w.author}`} onClick={() => show([w.id], !w.shown)}>
                        {w.shown ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}{w.shown ? "Ẩn khỏi thiệp" : "Hiện trên thiệp"}
                      </Button>
                      <Button variant="ghost" className="text-destructive" disabled={pending} aria-label={`Xoá: lời chúc của ${w.author}`} onClick={() => setDeleted(w, true)}><Trash2 aria-hidden="true" className="size-5" />Xoá</Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {list.length > limit && <Button variant="outline" size="lg" className="mt-3 w-full" onClick={() => setLimit((n) => n + PAGE)}>Hiện thêm lời chúc</Button>}
          </section>
        )}
      </div>
      <UndoToast label={removed ? `Đã xoá lời chúc của ${removed.author}.` : undefined} onUndo={() => removed && setDeleted(removed, false)} onClose={() => setRemoved(null)} />
    </>
  );
}
