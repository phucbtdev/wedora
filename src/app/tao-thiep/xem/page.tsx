import type { Metadata } from "next";
import { getMusic } from "@/lib/supabase/music";
import { FullPreview } from "@/features/editor/full-preview";

export const metadata: Metadata = { title: "Xem thử thiệp", robots: { index: false } };

export default async function Page() {
  return <FullPreview library={await getMusic()} />;
}
