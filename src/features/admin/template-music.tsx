"use client";

import { useId, useState, useTransition } from "react";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminData } from "./admin-data";
import { changeMusic, listMusic } from "./music-actions";
import type { MusicAdmin } from "./music-repository";

const block = "flex flex-col gap-1.5 rounded-3xl bg-background p-5";

/** Bản nhạc của một mẫu. Chỉ tải kho nhạc khi mở tấm chi tiết của mẫu. */
export const TemplateMusic = ({ templateId }: { templateId: string }) => (
  <AdminData load={listMusic} input={undefined} loading={<Skeleton className="h-32 rounded-3xl" />}>{(music) => <Picker initial={music} templateId={templateId} />}</AdminData>
);

function Picker({ initial, templateId }: { initial: MusicAdmin; templateId: string }) {
  const id = useId();
  const [music, setMusic] = useState(initial);
  const [message, setMessage] = useState<{ text: string; error?: boolean }>({ text: "Thiệp để “Theo mẫu thiệp” sẽ phát bản này, kể cả thiệp đã gửi." });
  const [pending, start] = useTransition();
  const { trackId } = music.templates.find((t) => t.id === templateId)!;
  const assign = (next: string) =>
    start(async () => {
      setMessage({ text: "Đang lưu…" });
      const result = await changeMusic({ change: "assign", id: next, templateId }).catch(() => ({ ok: false as const, message: "Chưa lưu được. Hãy kiểm tra mạng rồi thử lại." }));
      if (!result.ok) return setMessage({ text: result.message, error: true });
      setMusic(result.music);
      setMessage({ text: `Mẫu này giờ phát bản ${result.music.tracks.find((t) => t.id === next)!.name}.` });
    });
  return (
    <div className={block}>
      <Label htmlFor={id}>Nhạc của mẫu</Label>
      <select id={id} value={trackId} aria-disabled={pending} onChange={(e) => !pending && assign(e.target.value)} className="h-12 w-full min-w-0 rounded-2xl border border-input bg-background px-4 text-base">
        {music.tracks.filter((t) => t.visible || t.id === trackId).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
      <p role={message.error ? "alert" : "status"} className={`text-sm ${message.error ? "font-medium text-destructive" : "text-muted-foreground"}`}>{message.text}</p>
    </div>
  );
}
