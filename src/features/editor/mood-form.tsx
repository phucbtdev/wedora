"use client";

import { musicTracks, type MusicChoice, type WeddingContent } from "@/lib/wedding-view";
import { findTemplate, musicSrc } from "@/templates";
import { MusicButton } from "@/templates/shared/music-button";
import { setContent } from "./use-content";

export function MoodForm({ content, templateId }: { content: WeddingContent; templateId: string }) {
  const template = findTemplate(templateId);
  const src = musicSrc(template, content.music);
  const options: [MusicChoice, string, string][] = [
    ["auto", "Theo mẫu thiệp", `Đang là bản ${musicTracks[template.music].name}, đổi mẫu thì nhạc đổi theo`],
    ...(Object.keys(musicTracks) as (keyof typeof musicTracks)[]).map((id): [MusicChoice, string, string] => [id, musicTracks[id].name, musicTracks[id].note]),
    ["off", "Không có nhạc", "Khách không thấy nút nhạc"],
  ];
  return (
    <>
      <fieldset className="min-w-0">
        <legend className="mb-1.5 text-sm font-medium">Nhạc nền</legend>
        {options.map(([id, name, note]) => (
          <label key={id} className="flex min-h-14 cursor-pointer items-center gap-3 border-b border-border py-2">
            <input type="radio" name="music" className="size-5 shrink-0 accent-primary" checked={content.music === id} onChange={() => setContent((c) => ({ ...c, music: id }))} />
            <span className="min-w-0">
              <span className="block font-medium">{name}</span>
              <span className="block text-sm text-muted-foreground">{note}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {src && <div className="flex"><MusicButton key={src} src={src} className="rounded-lg border border-input font-medium" /></div>}
      <p className="text-sm text-muted-foreground">Nhạc chỉ phát khi khách bấm Bật nhạc. Các bản nhạc do Wedora tự soạn, bạn dùng thoải mái.</p>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" className="size-5 shrink-0 accent-primary" checked={content.effects} onChange={(e) => { const effects = e.target.checked; setContent((c) => ({ ...c, effects })); }} />
        Hiệu ứng chuyển động trên thiệp
      </label>
    </>
  );
}
