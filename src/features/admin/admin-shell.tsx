"use client";

import { ArrowLeft, Gem, Heart, LayoutDashboard, LayoutTemplate, Music, ShieldAlert, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo, LogoMark } from "@/components/logo";
import { LogoLoader } from "@/components/logo-loader";
import { TabBar } from "@/components/tab-bar";
import { Button } from "@/components/ui/button";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountMenu } from "@/features/publish/account-menu";
import { signInHref } from "@/lib/sign-in";
import { useAccount } from "@/features/publish/account-store";

const nav = [
  { href: "/quan-tri", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/quan-tri/goi", label: "Gói và đơn", icon: Gem },
  { href: "/quan-tri/dam-cuoi", label: "Đám cưới", icon: Heart },
  { href: "/quan-tri/tai-khoan", label: "Tài khoản", icon: Users },
  { href: "/quan-tri/mau-thiep", label: "Mẫu thiệp", icon: LayoutTemplate },
  { href: "/quan-tri/nhac", label: "Nhạc", icon: Music },
];
// Thanh tab ở màn hình 360px chỉ đủ bốn mục; hai trang này vào từ thanh chọn ở đầu mục chứa nó.
const inside: Record<string, string> = { "/quan-tri": "/quan-tri/goi", "/quan-tri/mau-thiep": "/quan-tri/nhac" };
const tabs = nav.filter((t) => !Object.values(inside).includes(t.href)).map((t) => ({ ...t, also: inside[t.href] }));

export function AdminShell({ children }: { children: ReactNode }) {
  const account = useAccount();
  const path = usePathname();
  if (account === "loading") return <div role="status" className="min-h-dvh bg-grouped p-4"><span className="sr-only">Đang kiểm tra quyền…</span><LogoLoader /><Skeleton className="h-11 w-48 rounded-full" /><Skeleton className="mt-6 h-40 rounded-3xl" /></div>;
  // Chỉ để hiển thị. Dữ liệu được bảo vệ ở máy chủ, trong từng server action.
  if (account === "error" || account.state !== "signed-in" || !account.admin) return <Denied state={account === "error" ? "error" : account.state} path={path} />;
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader><Link href="/quan-tri" aria-label="Wedora, về tổng quan" className="flex min-h-11 w-fit items-center px-2"><Logo /></Link></SidebarHeader>
        <SidebarContent>
          <nav aria-label="Menu quản trị">
            <SidebarMenu>
              {nav.map(({ href, label, icon: Icon }) => (
                <li key={href}><SidebarMenuButton><Link href={href} aria-current={path === href ? "page" : undefined}><Icon aria-hidden="true" />{label}</Link></SidebarMenuButton></li>
              ))}
            </SidebarMenu>
          </nav>
        </SidebarContent>
        <SidebarFooter><SidebarMenuButton><Link href="/"><ArrowLeft aria-hidden="true" />Về trang chủ</Link></SidebarMenuButton></SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex min-h-16 items-center gap-2 px-4 md:px-6">
          <Link href="/" aria-label="Về trang chủ Wedora" className="grid size-11 place-items-center text-primary md:hidden"><LogoMark className="h-6 w-8.5" /></Link>
          <SidebarTrigger variant="outline" className="hidden md:inline-flex" />
          <p className="font-medium text-muted-foreground">Quản trị Wedora</p>
          <div className="ml-auto"><AccountMenu /></div>
        </header>
        <main className="w-full max-w-[1200px] px-4 pt-2 pb-28 md:px-6 md:pb-12">{children}</main>
      </SidebarInset>
      <TabBar label="Menu quản trị" tabs={tabs} />
    </SidebarProvider>
  );
}

const denied = {
  "signed-in": { text: "Tài khoản này không có quyền quản trị Wedora.", href: "/", action: "Về trang chủ" },
  "signed-out": { text: "Hãy đăng nhập bằng tài khoản quản trị để mở trang này.", href: "/dang-nhap", action: "Đăng nhập" },
  unavailable: { text: "Wedora chưa nối với cơ sở dữ liệu nên chưa có dữ liệu để xem.", href: "/", action: "Về trang chủ" },
  error: { text: "Không kiểm tra được tài khoản. Hãy kiểm tra mạng rồi tải lại trang.", href: "/", action: "Về trang chủ" },
};

function Denied({ state, path }: { state: keyof typeof denied; path: string }) {
  const { text, href, action } = denied[state];
  return (
    <main className="grid min-h-dvh place-items-center bg-grouped px-4 text-center">
      <div className="flex max-w-md flex-col items-center rounded-3xl bg-background p-8">
        <span aria-hidden="true" className="grid size-16 place-items-center rounded-3xl bg-primary/10 text-primary"><ShieldAlert className="size-8" /></span>
        <h1 className="mt-4 text-title font-semibold">Quản trị Wedora</h1>
        <p className="mt-2 text-muted-foreground">{text}</p>
        <Button asChild size="lg" className="mt-6"><Link href={state === "signed-out" ? signInHref(path) : href}>{action}</Link></Button>
      </div>
    </main>
  );
}
