"use client";

import { Copy, PartyPopper, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GroupedList, GroupedRow } from "@/components/ui/grouped-list";
import { useAccount } from "@/features/publish/account-store";
import { useCopyLink, useShare } from "@/features/publish/share-link";
import { EventIcon } from "./event-icon";
import type { RsvpResponse } from "./schema";
import type { EventTotal } from "./summary";

export function ResponsesSummary({ weddingId, responses, totals }: { weddingId: string; responses: RsvpResponse[]; totals: EventTotal[] }) {
  const account = useAccount();
  const coming = responses.filter((r) => r.attending);
  const published = typeof account === "object" && account.state === "signed-in" ? account.weddings.find((w) => w.weddingId === weddingId) : undefined;
  return (
    <div>
      <div className="rounded-3xl bg-background p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-muted-foreground">Đã nhận lời</p>
            <p className="text-xl font-medium"><span className="text-display font-semibold">{coming.reduce((n, r) => n + r.partySize, 0)}</span> người</p>
          </div>
          <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-3xl bg-primary/10 text-primary"><PartyPopper className="size-8" /></span>
        </div>
        <p className="mt-1 text-muted-foreground">{responses.length} câu trả lời, {responses.length - coming.length} khách báo bận</p>
        {published?.visible && <SendLink key={published.slug} slug={published.slug} />}
        {published && !published.visible && <p className="mt-3">{published.locked ? "Wedora đã khoá thiệp này" : "Thiệp đang tạm ẩn"} nên khách chưa xem và trả lời được.</p>}
      </div>
      {totals.length > 0 && (
        <section aria-labelledby="so-nguoi" className="mt-6">
          <h2 id="so-nguoi" className="mb-2 px-4 font-semibold text-muted-foreground">Số người theo lễ</h2>
          <GroupedList>
            {totals.map((t) => (
              <li key={t.id}>
                <GroupedRow icon={<EventIcon name={t.name} />}>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium wrap-anywhere">{t.name}</h3>
                    <p className="text-sm text-muted-foreground">Nhà trai {t.groom}, nhà gái {t.bride}</p>
                  </div>
                  <p className="text-xl font-semibold tabular-nums">{t.total}<span className="sr-only"> người</span></p>
                </GroupedRow>
              </li>
            ))}
          </GroupedList>
        </section>
      )}
    </div>
  );
}

function SendLink({ slug }: { slug: string }) {
  const { canShare, failed, share } = useShare(slug);
  const { state, copy } = useCopyLink(slug);
  return (
    <>
      {canShare ? (
        <Button size="lg" className="mt-4 w-full" onClick={share}><Share aria-hidden="true" className="size-5" />Gửi link thiệp</Button>
      ) : (
        <Button size="lg" className="mt-4 w-full" onClick={copy}><Copy aria-hidden="true" className="size-5" /><span aria-live="polite">{state === "copied" ? "Đã sao chép" : "Sao chép link"}</span></Button>
      )}
      {(failed || state === "failed") && (
        <p role="alert" className="mt-3">{failed ? "Chưa mở được bảng chia sẻ." : "Trình duyệt chặn sao chép."} Hãy nhấn giữ link này để sao chép: <span className="font-semibold break-all select-all">{window.location.origin}/{slug}</span></p>
      )}
    </>
  );
}
