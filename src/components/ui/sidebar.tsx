"use client";

import { Slot } from "@radix-ui/react-slot";
import { PanelLeft } from "lucide-react";
import { createContext, useContext, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "./sheet";

// Rút gọn từ sidebar của shadcn/ui, kiểu "offcanvas": bỏ thu nhỏ thành biểu tượng, menu con và phím tắt vì chưa cần.

const wide = "(min-width: 768px)";
const subscribe = (listener: () => void) => {
  const query = window.matchMedia(wide);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
};
const useIsMobile = () => useSyncExternalStore(subscribe, () => !window.matchMedia(wide).matches, () => false);

type SidebarState = { isMobile: boolean; open: boolean; openMobile: boolean; setOpenMobile: (open: boolean) => void; toggle: () => void };
const SidebarContext = createContext<SidebarState | null>(null);

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("useSidebar phải nằm trong SidebarProvider");
  return context;
}

export function SidebarProvider({ children }: { children: ReactNode }) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(true);
  const [openMobile, setOpenMobile] = useState(false);
  const toggle = () => (isMobile ? setOpenMobile(!openMobile) : setOpen(!open));
  return (
    <SidebarContext value={{ isMobile, open, openMobile, setOpenMobile, toggle }}>
      <div data-slot="sidebar-wrapper" className="flex min-h-dvh w-full">{children}</div>
    </SidebarContext>
  );
}

export function Sidebar({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  const { isMobile, open, openMobile, setOpenMobile } = useSidebar();
  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent side="left" className="bg-muted">
          <SheetTitle className="sr-only">{title}</SheetTitle>
          <SheetDescription className="sr-only">{description}</SheetDescription>
          {children}
        </SheetContent>
      </Sheet>
    );
  }
  if (!open) return null;
  return <div data-slot="sidebar" className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-y-auto border-r border-border bg-muted md:flex">{children}</div>;
}

export function SidebarTrigger(props: ComponentProps<typeof Button>) {
  const { isMobile, open, openMobile, toggle } = useSidebar();
  return <Button variant="ghost" size="icon" aria-label="Menu quản trị" aria-expanded={isMobile ? openMobile : open} onClick={toggle} {...props}><PanelLeft aria-hidden="true" className="size-5" /></Button>;
}

export const SidebarInset = ({ className, ...props }: ComponentProps<"div">) => <div data-slot="sidebar-inset" className={cn("flex min-w-0 flex-1 flex-col", className)} {...props} />;
export const SidebarHeader = ({ className, ...props }: ComponentProps<"div">) => <div className={cn("p-3", className)} {...props} />;
export const SidebarContent = ({ className, ...props }: ComponentProps<"div">) => <div className={cn("flex-1 p-3", className)} {...props} />;
export const SidebarFooter = ({ className, ...props }: ComponentProps<"div">) => <div className={cn("border-t border-border p-3", className)} {...props} />;
export const SidebarMenu = ({ className, ...props }: ComponentProps<"ul">) => <ul className={cn("flex flex-col gap-1", className)} {...props} />;

/** Đánh dấu mục đang mở bằng `aria-current="page"` trên thẻ con. */
export const SidebarMenuButton = ({ className, ...props }: ComponentProps<typeof Slot>) => (
  <Slot className={cn("flex min-h-11 w-full items-center gap-3 rounded-lg px-3 font-medium hover:bg-border aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground [&>svg]:size-5 [&>svg]:shrink-0", className)} {...props} />
);
