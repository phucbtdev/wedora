import type { Metadata } from "next";
import { PlansPanel } from "@/features/admin/plans-panel";

export const metadata: Metadata = { title: "Các gói" };

export default function Page() {
  return <PlansPanel />;
}
