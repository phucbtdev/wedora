import type { Metadata } from "next";
import { MusicPanel } from "@/features/admin/music-panel";

export const metadata: Metadata = { title: "Nhạc" };

export default function Page() {
  return <MusicPanel />;
}
