import { OverviewPanel } from "@/features/admin/overview-panel";
import { OverviewTabs } from "@/features/admin/overview-tabs";

export default function Page() {
  return (
    <>
      <OverviewTabs current="/quan-tri" />
      <h1 className="mb-6 text-title font-semibold">Tổng quan</h1>
      <OverviewPanel />
    </>
  );
}
