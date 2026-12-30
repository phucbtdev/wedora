"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useRef, useState, type MouseEvent } from "react";
import { LogoLoader } from "@/components/logo-loader";
import { Badge } from "@/components/ui/badge";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SwitchRow } from "@/components/ui/switch";
import { MusicButton } from "@/templates/shared/music-button";
import { AdminData } from "./admin-data";
import { Confirm } from "@/components/confirm";
import { changeMusic, listMusic } from "./music-actions";
import { MusicForm } from "./music-form";
import type { MusicAdmin, TrackItem } from "./music-repository";
import type { MusicChange } from "./music-schema";

export function MusicPanel() {
  return (
    <AdminData load={listMusic} input={undefined} loading={<div className="flex flex-col gap-4"><LogoLoader />{[0, 1, 2].map((i) => <Skeleton key={i} className="h-48 rounded-3xl" />)}</div>}>
      {(music) => <MusicManager initial={music} />}
    </AdminData>
  );
}

type Task = { kind: "form" | "remove"; track: TrackItem | null };

function MusicManager({ initial }: { initial: MusicAdmin }) {
  const [music, setMusic] = useState(initial);
  const [message, setMessage] = useState<{ text: string; error?: boolean }>({ text: "Các bản đang hiện là những bản cặp đôi chọn được trong trình sửa." });
  const [task, setTask] = useState<Task>({ kind: "form", track: null });
  const [open, setOpen] = useState(false);
  const [removal, setRemoval] = useState({ pending: false, error: "" });
  const saving = useRef(false);
  const opener = useRef<HTMLButtonElement>(null);

  /** Trả về lời báo lỗi, hoặc chuỗi rỗng khi đã lưu. */
  async function save(change: MusicChange, done: string) {
    const result = await changeMusic(change).catch(() => ({ ok: false as const, message: "Chưa lưu được. Hãy kiểm tra mạng rồi thử lại." }));
    if (!result.ok) return result.message;
    setMusic(result.music);
    setMessage({ text: done });
    setOpen(false);
    return "";
  }
  /** Thay đổi ngay tại chỗ, không qua tấm trượt. Lần trước chưa xong thì bỏ qua lần bấm này. */
  async function quick(change: MusicChange, done: string) {
    if (saving.current) return;
    saving.current = true;
    setMessage({ text: "Đang lưu…" });
    const error = await save(change, done);
    if (error) setMessage({ text: error, error: true });
    saving.current = false;
  }
  const show = (e: MouseEvent<HTMLButtonElement>, next: Task) => {
    opener.current = e.currentTarget;
    setTask(next);
    setRemoval({ pending: false, error: "" });
    setOpen(true);
  };
  const remove = async (track: TrackItem) => {
    setRemoval({ pending: true, error: "" });
    setRemoval({ pending: false, error: await save({ change: "remove", id: track.id }, `Đã xoá bản ${track.name}.`) });
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p role={message.error ? "alert" : "status"} className={message.error ? "font-medium text-destructive" : "text-muted-foreground"}>{message.text}</p>
        <Button size="lg" onClick={(e) => show(e, { kind: "form", track: null })}><Plus aria-hidden="true" className="size-5" />Thêm nhạc</Button>
      </div>
      <ul aria-label="Các bản nhạc" className="grid gap-4 xl:grid-cols-2">
        {music.tracks.map((t) => (
          <li key={t.id} aria-label={t.name} className="rounded-3xl bg-background p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 wrap-anywhere">
                <h2 className="text-xl font-semibold">{t.name}</h2>
                {t.note && <p className="text-muted-foreground">{t.note}</p>}
              </div>
              <div className="shrink-0"><MusicButton src={t.src} className="rounded-full glass-control font-medium" /></div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant={t.visible ? "success" : "warning"}>{t.visible ? "Đang hiện" : "Đang ẩn"}</Badge>
              {t.templates.map((name) => <Badge key={name}>Nhạc của {name}</Badge>)}
              <Badge>{t.weddings.toLocaleString("vi-VN")} thiệp tự chọn</Badge>
            </div>
            <p className="mt-3 text-sm wrap-anywhere text-muted-foreground">Nguồn: {t.source}</p>
            <div className="mt-2 border-t border-border"><SwitchRow checked={t.visible} onChange={(e) => { const visible = e.target.checked; void quick({ change: "show", id: t.id, visible }, visible ? `Đã hiện bản ${t.name}.` : `Đã ẩn bản ${t.name}. Thiệp đang dùng vẫn phát như cũ.`); }}>Cho cặp đôi chọn</SwitchRow></div>
            <div className="mt-1 flex flex-wrap gap-2">
              <Button variant="outline" aria-label={`Sửa ${t.name}`} onClick={(e) => show(e, { kind: "form", track: t })}><Pencil aria-hidden="true" className="size-5" />Sửa</Button>
              {!t.bundled && <Button variant="outline" aria-label={`Xoá ${t.name}`} className="text-destructive" onClick={(e) => show(e, { kind: "remove", track: t })}><Trash2 aria-hidden="true" className="size-5" />Xoá</Button>}
            </div>
          </li>
        ))}
      </ul>

      <section aria-labelledby="nhac-mau" className="mt-10">
        <h2 id="nhac-mau" className="text-xl font-semibold">Nhạc của từng mẫu</h2>
        <p className="mt-1 mb-4 text-muted-foreground">Thiệp để “Theo mẫu thiệp” sẽ phát bản này, kể cả thiệp đã gửi.</p>
        <ul className="rounded-3xl bg-background px-5">
          {music.templates.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border py-3 first:border-t-0">
              <label htmlFor={`nhac-${t.id}`} className="font-medium">{t.name}</label>
              <select id={`nhac-${t.id}`} value={t.trackId} onChange={(e) => { const track = music.tracks.find((x) => x.id === e.target.value)!; void quick({ change: "assign", id: track.id, templateId: t.id }, `Mẫu ${t.name} giờ phát bản ${track.name}.`); }} className="h-11 max-w-full min-w-0 rounded-2xl border border-input bg-background px-3 text-base">
                {music.tracks.filter((x) => x.visible || x.id === t.trackId).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </li>
          ))}
        </ul>
      </section>

      <BottomSheet open={open} onClose={() => setOpen(false)} onClosed={() => opener.current?.focus({ preventScroll: true })} title={task.track ? task.track.name : "Thêm nhạc"}>
        {task.kind === "remove" && task.track ? (
          <Confirm ask="Xoá bản nhạc này?" label="Xoá bản nhạc" doing="Đang xoá…" risky {...removal} onCancel={() => setOpen(false)} onConfirm={() => void remove(task.track!)}>
            <p>File nhạc mất hẳn, muốn dùng lại phải tải lên lần nữa. Bản đang có thiệp dùng hoặc đang là nhạc của mẫu thì không xoá được.</p>
          </Confirm>
        ) : (
          <MusicForm track={task.track} save={(change) => save(change, change.change === "add" ? `Đã thêm bản ${change.name}.` : "Đã lưu thay đổi.")} />
        )}
      </BottomSheet>
    </>
  );
}
