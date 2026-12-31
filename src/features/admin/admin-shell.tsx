"use client";

import { ArrowLeft, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo, LogoMark } from "@/components/logo";
import { LogoLoader } from "@/components/logo-loader";
import { TabBar } from "@/components/tab-bar";
import { Button } from "@/components/ui/button";
import { segment, segmentedTrack } from "@/components/ui/segmented";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountMenu } from "@/features/publish/account-menu";
import { signInHref } from "@/lib/sign-in";
import { useAccount } from "@/features/publish/account-store";
import { sectionOf, sections } from "./sections";

const tabs = sections.map(({ label, icon, pages }) => ({ href: pages[0]!.href, label, icon, also: pages.slice(1).map((p) => p.href) }));

export function AdminShell({ children }: { children: ReactNode }) {
  const account = useAccount();
  const path = usePathname();
  if (account === "loading") return <div role="status" className="min-h-dvh bg-grouped p-4"><span className="sr-only">Đang kiểm tra quyền…</span><LogoLoader /><Skeleton className="h-11 w-48 rounded-full" /><Skeleton className="mt-6 h-40 rounded-3xl" /></div>;
  // Chỉ để hiển thị. Dữ liệu được bảo vệ ở máy chủ, trong từng server action.
  if (account === "error" || account.state !== "signed-in" || !account.admin) return <Denied state={account === "error" ? "error" : account.state} path={path} />;
  const section = sectionOf(path);
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader><Link href="/quan-tri" aria-label="Wedora, về tổng quan" className="flex min-h-11 w-fit items-center px-2"><Logo /></Link></SidebarHeader>
        <SidebarContent>
          <nav aria-label="Menu quản trị">
            <SidebarMenu>
              {tabs.map(({ href, label, icon: Icon, also }) => (
                <li key={href}><SidebarMenuButton><Link href={href} aria-current={path === href || also.includes(path) ? "page" : undefined}><Icon aria-hidden="true" />{label}</Link></SidebarMenuButton></li>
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
          <h1 className="text-xl font-semibold md:text-title">{section.label}</h1>
          <div className="ml-auto"><AccountMenu /></div>
        </header>
        <main className="w-full max-w-[1200px] px-4 pt-2 pb-28 md:px-6 md:pb-12">
          {section.pages.length > 1 && (
            <nav aria-label={section.label} className="mb-5 max-w-md">
              <ul className={segmentedTrack}>
                {section.pages.map((p) => <li key={p.href}><Link href={p.href} aria-current={p.href === path ? "page" : undefined} className={segment}>{p.label}</Link></li>)}
              </ul>
            </nav>
          )}
          {children}
        </main>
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
