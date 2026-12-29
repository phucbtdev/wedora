import type { Metadata } from "next";
import { MusicPanel } from "@/features/admin/music-panel";
import { TemplateTabs } from "@/features/admin/template-tabs";

export const metadata: Metadata = { title: "Nhạc" };

export default function Page() {
  return (
    <>
      <TemplateTabs current="/quan-tri/nhac" />
      <h1 className="mb-2 text-title font-semibold">Nhạc</h1>
      <MusicPanel />
    </>
  );
}
