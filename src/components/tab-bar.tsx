"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CountBadge } from "./count-badge";
import { LinkLoader } from "./logo-loader";

export type Tab = { href: string; label: string; icon: LucideIcon; /** Các trang khác cũng thuộc mục này */ also?: string[]; /** Số thứ mới chưa xem */ news?: number };

/** Thanh điều hướng trên điện thoại. Trang dùng nó phải chừa khoảng trống ở cuối (`pb-28`), không thì nội dung cuối bị che. */
export function TabBar({ label, tabs }: { label: string; tabs: Tab[] }) {
  const path = usePathname();
  return (
    <nav aria-label={label} className="fixed inset-x-4 bottom-[calc(12px+env(safe-area-inset-bottom))] z-20 mx-auto max-w-md rounded-full glass p-1.5 md:hidden">
      <ul className="grid auto-cols-[minmax(max-content,1fr)] grid-flow-col">
        {tabs.map(({ href, label: name, icon: Icon, also, news = 0 }) => (
          <li key={name}>
            <Link href={href} aria-label={news > 0 ? `${name}, ${news} mới` : undefined} aria-current={path === href.split("?")[0] || also?.includes(path) ? "page" : undefined} className="flex min-h-14 flex-col items-center justify-center rounded-full px-2.5 text-sm font-medium aria-[current]:glass-lens aria-[current]:font-semibold aria-[current]:text-primary">
              <span className="relative"><Icon aria-hidden="true" className="size-5.5" /><CountBadge count={news} className="absolute -top-2 left-3.5 border-2 border-background" /></span>
              {name}
              <LinkLoader />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
