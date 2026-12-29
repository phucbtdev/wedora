"use client";

import { Mail, User, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LinkLoader } from "./logo-loader";

export type Tab = { href: string; label: string; icon: LucideIcon; /** Trang con cũng thuộc mục này */ also?: string };

/** Thanh điều hướng trên điện thoại. Trang dùng nó phải chừa khoảng trống ở cuối (`pb-28`), không thì nội dung cuối bị che. */
export function TabBar({ label, tabs }: { label: string; tabs: Tab[] }) {
  const path = usePathname();
  return (
    <nav aria-label={label} className="fixed inset-x-4 bottom-[calc(12px+env(safe-area-inset-bottom))] z-20 mx-auto max-w-md rounded-full glass p-1.5 md:hidden">
      <ul className="grid auto-cols-fr grid-flow-col">
        {tabs.map(({ href, label: name, icon: Icon, also }) => (
          <li key={href}>
            <Link href={href} aria-current={path === href || path === also ? "page" : undefined} className="flex min-h-14 flex-col items-center justify-center rounded-full text-sm font-medium aria-[current]:glass-lens aria-[current]:font-semibold aria-[current]:text-primary">
              <Icon aria-hidden="true" className="size-5.5" />
              {name}
              <LinkLoader />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const coupleTabs: Tab[] = [
  { href: "/tao-thiep", label: "Thiệp", icon: Mail },
  { href: "/khach-moi", label: "Khách mời", icon: Users },
  { href: "/dang-nhap", label: "Tài khoản", icon: User },
];

export const CoupleTabBar = () => <TabBar label="Khu quản lý" tabs={coupleTabs} />;
