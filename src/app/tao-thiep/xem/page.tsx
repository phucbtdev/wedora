import type { Metadata } from "next";
import { FullPreview } from "@/features/editor/full-preview";

export const metadata: Metadata = { title: "Xem thử thiệp", robots: { index: false } };

export default function Page() {
  return <FullPreview />;
}
