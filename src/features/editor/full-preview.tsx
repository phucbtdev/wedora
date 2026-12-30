"use client";

import Link from "next/link";
import { LogoLoader } from "@/components/logo-loader";
import { RsvpSection } from "@/features/rsvp/rsvp-section";
import { WishSection } from "@/features/wishes/wish-section";
import { trackOf, type MusicLibrary } from "@/lib/music";
import { findTemplate } from "@/templates";
import { Invitation } from "@/templates/invitation";
import { useDraft } from "./draft-store";

export function FullPreview({ library }: { library: MusicLibrary }) {
  const { status, draft } = useDraft();
  const template = findTemplate(draft.templateId);
  return (
    <>
      <header className="sticky top-0 z-20 flex items-center justify-between gap-4 glass-bar px-4 py-1.5">
        <Link href="/tao-thiep" className="flex min-h-11 items-center font-medium underline underline-offset-4">Quay lại sửa</Link>
        <p className="text-sm text-muted-foreground">Bản xem thử, chỉ có trên máy này</p>
      </header>
      <main className="flow-root min-h-dvh bg-grouped">
        {status === "loading" ? (
          <><p role="status" className="sr-only">Đang mở thiệp…</p><LogoLoader /></>
        ) : (
          <div className="mx-auto max-w-[480px]"><Invitation template={template} content={draft.content} music={trackOf(library, template, draft.content.music)?.src ?? null} opening nameScope="xem-thu" wishes={WishSection({ content: draft.content, theme: template.theme })} rsvp={RsvpSection({ content: draft.content, theme: template.theme })} /></div>
        )}
      </main>
    </>
  );
}
