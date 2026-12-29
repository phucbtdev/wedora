import Link from "next/link";
import { segment, segmentedTrack } from "@/components/ui/segmented";

const tabs = [["/quan-tri/mau-thiep", "Mẫu thiệp"], ["/quan-tri/nhac", "Nhạc"]] as const;

/** Trên điện thoại, mẫu và nhạc chung một mục vì thanh tab không đủ chỗ cho năm mục. Máy tính đã có ở cột bên. */
export function TemplateTabs({ current }: { current: (typeof tabs)[number][0] }) {
  return (
    <nav aria-label="Mẫu và nhạc" className="mb-4 md:hidden">
      <ul className={segmentedTrack}>
        {tabs.map(([href, label]) => <li key={href}><Link href={href} aria-current={href === current ? "page" : undefined} className={segment}>{label}</Link></li>)}
      </ul>
    </nav>
  );
}
