"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { RsvpResponse } from "@/features/rsvp/schema";
import { fold } from "@/lib/fold";
import { eventHosts } from "@/lib/wedding-view";
import { matchAnswer } from "./actions";
import type { Guest } from "./schema";
import { useSave } from "@/lib/use-save";

type Props = { weddingId: string; response: RsvpResponse; /** Khách chưa có câu trả lời */ waiting: Guest[]; onReload: () => Promise<void> };

/** Ghép câu trả lời từ link chung với một khách trong danh sách, hoặc bỏ ghép khi nhầm. */
export function MatchGuest({ weddingId, response, waiting, onReload }: Props) {
  const id = useId();
  // Trùng tên thì chọn sẵn, cặp đôi vẫn là người bấm ghép.
  const [chosen, setChosen] = useState(() => waiting.find((g) => fold(g.name) === fold(response.guestName))?.id ?? "");
  const { pending, error, setError, save } = useSave(onReload);

  return (
    <div className="flex flex-col gap-3 rounded-3xl bg-background p-5">
      {response.guestId ? (
        <>
          <p>Đã ghép với <strong className="font-semibold">{response.guestName}</strong> trong danh sách khách.</p>
          <Button variant="outline" disabled={pending} onClick={() => save(() => matchAnswer(weddingId, response.id, null))}>{pending ? "Đang bỏ ghép…" : "Bỏ ghép"}</Button>
        </>
      ) : waiting.length === 0 ? (
        <p>Chưa đối chiếu. Mọi khách trong danh sách đều đã có câu trả lời, nên không còn ai để ghép.</p>
      ) : (
        <>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={id}>Đây là khách nào trong danh sách?</Label>
            <select id={id} value={chosen} onChange={(e) => { setError(""); setChosen(e.target.value); }} className="min-h-12 w-full truncate rounded-2xl border border-input bg-background px-4 text-base">
              <option value="">Chọn khách</option>
              {waiting.map((g) => <option key={g.id} value={g.id}>{g.name} ({eventHosts[g.side]})</option>)}
            </select>
          </div>
          <Button variant="outline" disabled={pending} onClick={() => (chosen ? save(() => matchAnswer(weddingId, response.id, chosen)) : setError("Hãy chọn một khách trước."))}>{pending ? "Đang ghép…" : "Ghép với khách này"}</Button>
        </>
      )}
      {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
    </div>
  );
}
