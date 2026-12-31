import Link from "next/link";
import { segment, segmentedTrack } from "@/components/ui/segmented";

const tabs = [["/quan-tri", "Tổng quan"], ["/quan-tri/goi", "Gói và đơn"]] as const;

/** Trên điện thoại, tổng quan và đơn chung một mục vì thanh tab không đủ chỗ. Máy tính đã có ở cột bên. */
export function OverviewTabs({ current }: { current: (typeof tabs)[number][0] }) {
  return (
    <nav aria-label="Tổng quan và gói" className="mb-4 md:hidden">
      <ul className={segmentedTrack}>
        {tabs.map(([href, label]) => <li key={href}><Link href={href} aria-current={href === current ? "page" : undefined} className={segment}>{label}</Link></li>)}
      </ul>
    </nav>
  );
}
