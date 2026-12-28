"use client";

import { Mail, User, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/tao-thiep", label: "Thiệp", icon: Mail },
  { href: "/khach-moi", label: "Khách mời", icon: Users },
  { href: "/dang-nhap", label: "Tài khoản", icon: User },
];

/** Thanh điều hướng của cặp đôi trên điện thoại. Trang dùng nó phải chừa khoảng trống ở cuối (`pb-28`), không thì nội dung cuối bị che. */
export function TabBar() {
  const path = usePathname();
  return (
    <nav aria-label="Khu quản lý" className="fixed inset-x-4 bottom-[calc(12px+env(safe-area-inset-bottom))] z-20 mx-auto max-w-md rounded-full bg-background/90 p-1.5 shadow-lg backdrop-blur-lg md:hidden">
      <ul className="grid grid-cols-3">
        {tabs.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} aria-current={path === href ? "page" : undefined} className="flex min-h-14 flex-col items-center justify-center rounded-full text-sm font-medium aria-[current]:bg-primary/10 aria-[current]:font-semibold aria-[current]:text-primary">
              <Icon aria-hidden="true" className="size-5.5" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
