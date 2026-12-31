"use client";

import { Heart, LayoutTemplate, Pencil, Plus, Scale, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRef, useState, type MouseEvent } from "react";
import { LogoLoader } from "@/components/logo-loader";
import { Badge } from "@/components/ui/badge";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { ActionRow, DetailRow, GroupedList, rowAction } from "@/components/ui/grouped-list";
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

const INTRO = "Các bản đang hiện là những bản cặp đôi chọn được trong trình sửa.";

type Task = { kind: "view" | "form" | "remove"; track: TrackItem | null };

function MusicManager({ initial }: { initial: MusicAdmin }) {
  const [music, setMusic] = useState(initial);
  const [message, setMessage] = useState<{ text: string; error?: boolean }>({ text: INTRO });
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
    if (change.change !== "show") setOpen(false);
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

  // Lấy lại từ danh sách mới nhất, để tấm chi tiết đổi theo ngay khi bật tắt.
  const shown = music.tracks.find((t) => t.id === task.track?.id);
  return (
    <>
      <div className="mb-4 flex max-w-3xl flex-wrap items-center justify-between gap-3">
        <p role={message.error ? "alert" : "status"} className={message.error ? "font-medium text-destructive" : "text-muted-foreground"}>{message.text}</p>
        <Button size="lg" onClick={(e) => show(e, { kind: "form", track: null })}><Plus aria-hidden="true" className="size-5" />Thêm nhạc</Button>
      </div>
      <GroupedList aria-label="Các bản nhạc" className="max-w-3xl">
        {music.tracks.map((t) => (
          <li key={t.id} aria-label={t.name} className="flex items-center border-t border-border first:border-t-0">
            <button type="button" aria-haspopup="dialog" aria-label={`Xem ${t.name}`} className={`${rowAction} min-w-0 flex-1 px-4 py-2.5 text-left`} onClick={(e) => show(e, { kind: "view", track: t })}>
              <span className="flex items-center gap-2"><span className="min-w-0 truncate">{t.name}</span>{!t.visible && <Badge variant="warning">Đang ẩn</Badge>}</span>
              <span className="block truncate text-sm font-normal text-muted-foreground">{t.note || "Chưa có mô tả"}</span>
            </button>
            <div className="shrink-0 pr-4"><MusicButton src={t.src} className="rounded-full glass-control font-medium" /></div>
          </li>
        ))}
      </GroupedList>
      <p className="mt-5 text-sm text-muted-foreground">Muốn đổi nhạc của một mẫu thì mở mẫu đó ở <Link href="/quan-tri/mau-thiep" className="font-medium text-primary underline underline-offset-4">Mẫu thiệp</Link>.</p>

      <BottomSheet open={open} onClose={() => setOpen(false)} onClosed={() => opener.current?.focus({ preventScroll: true })} title={task.track ? task.track.name : "Thêm nhạc"}>
        {task.kind === "view" && shown ? (
          <>
            <GroupedList>
              <DetailRow color="soft" icon={<LayoutTemplate />} label="Nhạc của mẫu">{shown.templates.join(", ") || "Chưa mẫu nào"}</DetailRow>
              <DetailRow color="soft" icon={<Heart />} label="Cặp đôi tự chọn">{shown.weddings.toLocaleString("vi-VN")} thiệp</DetailRow>
              <DetailRow color="soft" icon={<Scale />} label="Nguồn">{shown.source}</DetailRow>
            </GroupedList>
            <div className="rounded-3xl bg-background px-5 py-1">
              <SwitchRow checked={shown.visible} onChange={(e) => { const visible = e.target.checked; void quick({ change: "show", id: shown.id, visible }, visible ? `Đã hiện bản ${shown.name}.` : `Đã ẩn bản ${shown.name}. Thiệp đang dùng vẫn phát như cũ.`); }}>Cho cặp đôi chọn</SwitchRow>
            </div>
            {message.text !== INTRO && <p role={message.error ? "alert" : "status"} className={message.error ? "font-medium text-destructive" : "text-muted-foreground"}>{message.text}</p>}
            <GroupedList>
              <li><button type="button" className={rowAction} onClick={() => setTask({ kind: "form", track: shown })}><ActionRow icon={<Pencil />}>Sửa thông tin</ActionRow></button></li>
              {!shown.bundled && <li><button type="button" className={rowAction} onClick={() => setTask({ kind: "remove", track: shown })}><ActionRow color="red" icon={<Trash2 />}>Xoá bản nhạc</ActionRow></button></li>}
            </GroupedList>
          </>
        ) : task.kind === "remove" && task.track ? (
          <Confirm ask="Xoá bản nhạc này?" label="Xoá bản nhạc" doing="Đang xoá…" risky {...removal} onCancel={() => setTask({ kind: "view", track: task.track })} onConfirm={() => void remove(task.track!)}>
            <p>File nhạc mất hẳn, muốn dùng lại phải tải lên lần nữa. Bản đang có thiệp dùng hoặc đang là nhạc của mẫu thì không xoá được.</p>
          </Confirm>
        ) : (
          <MusicForm track={task.track} save={(change) => save(change, change.change === "add" ? `Đã thêm bản ${change.name}.` : "Đã lưu thay đổi.")} />
        )}
      </BottomSheet>
    </>
  );
}
