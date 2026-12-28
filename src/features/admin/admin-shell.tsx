"use client";

import { ArrowLeft, Heart, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountMenu } from "@/features/publish/account-menu";
import { useAccount } from "@/features/publish/account-store";

const nav = [
  { href: "/quan-tri", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/quan-tri/dam-cuoi", label: "Đám cưới", icon: Heart },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const account = useAccount();
  if (account === "loading") return <div role="status" className="p-6"><span className="sr-only">Đang kiểm tra quyền…</span><Skeleton className="h-11 w-48" /><Skeleton className="mt-6 h-40" /></div>;
  // Chỉ để hiển thị. Dữ liệu được bảo vệ ở máy chủ, trong từng server action.
  if (account === "error" || account.state !== "signed-in" || !account.admin) return <Denied state={account === "error" ? "error" : account.state} />;
  return (
    <SidebarProvider>
      <Sidebar title="Menu quản trị" description="Các trang quản trị Wedora"><Nav /></Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-20 flex min-h-16 items-center gap-2 border-b border-border bg-background px-3 md:px-6">
          <SidebarTrigger />
          <p className="font-medium">Quản trị Wedora</p>
          <div className="ml-auto"><AccountMenu /></div>
        </header>
        <main className="w-full max-w-[1200px] px-4 py-6 md:px-6 md:py-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

function Nav() {
  const path = usePathname();
  const { setOpenMobile } = useSidebar();
  const close = () => setOpenMobile(false);
  return (
    <>
      <SidebarHeader><Link href="/quan-tri" onClick={close} aria-label="Wedora, về tổng quan" className="flex min-h-11 w-fit items-center px-2"><Logo /></Link></SidebarHeader>
      <SidebarContent>
        <nav aria-label="Menu quản trị">
          <SidebarMenu>
            {nav.map(({ href, label, icon: Icon }) => (
              <li key={href}><SidebarMenuButton><Link href={href} onClick={close} aria-current={path === href ? "page" : undefined}><Icon aria-hidden="true" />{label}</Link></SidebarMenuButton></li>
            ))}
          </SidebarMenu>
        </nav>
      </SidebarContent>
      <SidebarFooter><SidebarMenuButton><Link href="/"><ArrowLeft aria-hidden="true" />Về trang chủ</Link></SidebarMenuButton></SidebarFooter>
    </>
  );
}

const denied = {
  "signed-in": { text: "Tài khoản này không có quyền quản trị Wedora.", href: "/", action: "Về trang chủ" },
  "signed-out": { text: "Hãy đăng nhập bằng tài khoản quản trị rồi mở lại trang này.", href: "/dang-nhap", action: "Đăng nhập" },
  unavailable: { text: "Wedora chưa nối với cơ sở dữ liệu nên chưa có dữ liệu để xem.", href: "/", action: "Về trang chủ" },
  error: { text: "Không kiểm tra được tài khoản. Hãy kiểm tra mạng rồi tải lại trang.", href: "/", action: "Về trang chủ" },
};

function Denied({ state }: { state: keyof typeof denied }) {
  const { text, href, action } = denied[state];
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <h1 className="text-title font-semibold">Quản trị Wedora</h1>
        <p className="mt-3 text-muted-foreground">{text}</p>
        <Button asChild className="mt-6"><Link href={href}>{action}</Link></Button>
      </div>
    </main>
  );
}
