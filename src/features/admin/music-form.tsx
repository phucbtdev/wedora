"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { startMusicUpload } from "./music-actions";
import type { TrackItem } from "./music-repository";
import { MAX_MUSIC_BYTES, type MusicChange } from "./music-schema";

/** Mở thử phần đầu file ở trình duyệt, để không tải lên thứ mà máy khách không phát được. */
const playable = (file: File) =>
  new Promise<boolean>((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const done = (ok: boolean) => { URL.revokeObjectURL(url); resolve(ok); };
    audio.onloadedmetadata = () => done(true);
    audio.onerror = () => done(false);
    audio.src = url;
  });

async function checkFile(file: File | null) {
  if (!file || file.size === 0) return "Hãy chọn một file MP3.";
  if (file.size > MAX_MUSIC_BYTES) return "File lớn hơn 5 MB, khách mở bằng 4G sẽ lâu. Hãy nén xuống 128 kbps rồi chọn lại.";
  if (!/\.mp3$/i.test(file.name) || !(await playable(file))) return "File này không phải MP3 hoặc không phát được. Hãy chọn file khác.";
  return "";
}

/** Thêm bản nhạc mới, hoặc sửa thông tin một bản đang có. `save` trả về lời báo lỗi, hoặc chuỗi rỗng khi xong. */
export function MusicForm({ track, save }: { track: TrackItem | null; save: (change: MusicChange) => Promise<string> }) {
  const id = useId();
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const file = data.get("file") as File | null;
    const details = { name: text("name"), note: text("note"), source: text("source") };
    start(async () => {
      setError("");
      const problem = (!track && (await checkFile(file))) || (!details.name && "Hãy đặt tên bản nhạc.") || (!details.source && "Hãy ghi nguồn và quyền sử dụng của bản nhạc.");
      if (problem) return setError(problem);
      try {
        if (track) return setError(await save({ change: "edit", id: track.id, ...details }));
        const upload = await startMusicUpload();
        if (!upload) return setError("Phiên quản trị đã hết. Hãy tải lại trang.");
        const sent = await fetch(upload.url, { method: "PUT", headers: { "content-type": "audio/mpeg" }, body: file });
        if (!sent.ok) return setError("Chưa tải được file lên. Hãy thử lại.");
        setError(await save({ change: "add", id: upload.id, ...details }));
      } catch {
        setError("Chưa lưu được. Hãy kiểm tra mạng rồi thử lại.");
      }
    });
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-3xl bg-background p-5">
      {!track && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-file`}>File nhạc</Label>
          <input id={`${id}-file`} name="file" type="file" accept="audio/mpeg,.mp3" aria-describedby={`${id}-file-hint`} className="w-full min-w-0 text-base file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-grouped file:px-4 file:font-medium" />
          <p id={`${id}-file-hint`} className="text-sm text-muted-foreground">MP3, tối đa 5 MB. Nhạc sẽ phát lặp lại, nên chọn bản không lời.</p>
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-name`}>Tên bản nhạc</Label>
        <Input id={`${id}-name`} name="name" defaultValue={track?.name} maxLength={40} autoComplete="off" placeholder="Ví dụ: Chiều vàng" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-note`}>Mô tả ngắn (không bắt buộc)</Label>
        <Input id={`${id}-note`} name="note" defaultValue={track?.note} maxLength={80} autoComplete="off" placeholder="Ví dụ: Violin, nhẹ nhàng" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-source`}>Nguồn và quyền sử dụng</Label>
        <Input id={`${id}-source`} name="source" defaultValue={track?.source} maxLength={300} autoComplete="off" placeholder="Ví dụ: mua ở…, giấy phép số…" aria-describedby={`${id}-source-hint`} />
        <p id={`${id}-source-hint`} className="text-sm text-muted-foreground">Chỉ quản trị thấy. Chỉ thêm bản mà Wedora được phép dùng trên website thương mại; nhạc tải từ YouTube, Zing hay TikTok thì không được.</p>
      </div>
      {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
      <Button size="lg" disabled={pending}>{pending ? (track ? "Đang lưu…" : "Đang tải lên…") : track ? "Lưu thay đổi" : "Tải lên và thêm"}</Button>
    </form>
  );
}
