"use client";

import Link from "next/link";
import { SwitchRow } from "@/components/ui/switch";
import { templateTrack, trackOf, type MusicLibrary } from "@/lib/music";
import type { WeddingContent } from "@/lib/wedding-view";
import { findTemplate } from "@/templates";
import { MusicButton } from "@/templates/shared/music-button";
import { setContent } from "./use-content";

export function MoodForm({ content, templateId, library }: { content: WeddingContent; templateId: string; library: MusicLibrary }) {
  const template = findTemplate(templateId);
  const track = trackOf(library, template, content.music);
  // Bản vừa bị ẩn mà thiệp đang dùng thì vẫn hiện, để lựa chọn không biến mất dưới tay người dùng.
  const choices = library.tracks.filter((t) => t.visible || t.id === content.music);
  const options = [
    ["auto", "Theo mẫu thiệp", `Đang là bản ${templateTrack(library, template).name}, đổi mẫu thì nhạc đổi theo`],
    ...choices.map((t) => [t.id, t.name, t.note]),
    ["off", "Không có nhạc", "Khách không thấy nút nhạc"],
  ] as [string, string, string][];
  // Bản đã chọn không còn trong kho thì thiệp đang phát nhạc của mẫu.
  const selected = options.some(([id]) => id === content.music) ? content.music : "auto";
  return (
    <>
      <fieldset className="min-w-0">
        <legend className="mb-1.5 text-sm font-medium">Nhạc nền</legend>
        {options.map(([id, name, note]) => (
          <label key={id} className="flex min-h-14 cursor-pointer items-center gap-3 border-b border-border py-2">
            <input type="radio" name="music" className="size-5 shrink-0 accent-primary" checked={selected === id} onChange={() => setContent((c) => ({ ...c, music: id }))} />
            <span className="min-w-0">
              <span className="block font-medium">{name}</span>
              {note && <span className="block text-sm text-muted-foreground">{note}</span>}
            </span>
          </label>
        ))}
      </fieldset>
      {track && <div className="flex"><MusicButton key={track.src} src={track.src} className="rounded-full glass-control font-medium" /></div>}
      <p className="text-sm text-muted-foreground">Nhạc phát khi khách bấm Mở thiệp hoặc Bật nhạc. Wedora có quyền dùng các bản nhạc này, bạn chọn thoải mái.</p>
      <SwitchRow checked={content.effects} onChange={(e) => { const effects = e.target.checked; setContent((c) => ({ ...c, effects })); }}>Hiệu ứng chuyển động trên thiệp</SwitchRow>
      {content.effects && <SwitchRow checked={content.opening} onChange={(e) => { const opening = e.target.checked; setContent((c) => ({ ...c, opening })); }}>Màn mở thiệp</SwitchRow>}
      {content.effects && content.opening && (
        <p className="text-sm text-muted-foreground">Mỗi lần vào link, khách bấm Mở thiệp thì thiệp mở ra và nhạc phát. <Link href="/tao-thiep/xem" className="font-medium text-foreground underline underline-offset-4">Xem thử như khách</Link></p>
      )}
      {content.effects && content.opening && (
        <div>
          <SwitchRow checked={content.askName} onChange={(e) => { const askName = e.target.checked; setContent((c) => ({ ...c, askName })); }}>Hỏi tên khách khi mở thiệp</SwitchRow>
          <p className="text-sm text-muted-foreground">Khách mở link chung được ghi tên mình nếu muốn, và thiệp hiện &quot;Thân gửi&quot; kèm tên đó. Link riêng đã có sẵn tên nên không hỏi.</p>
        </div>
      )}
    </>
  );
}
