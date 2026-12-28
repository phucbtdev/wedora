"use client";

import { Slot } from "@radix-ui/react-slot";
import { PanelLeft } from "lucide-react";
import { createContext, useContext, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

// Rút gọn từ sidebar của shadcn/ui, chỉ dùng từ máy tính bảng trở lên. Trên điện thoại, `TabBar` làm việc này.

const SidebarContext = createContext<{ open: boolean; toggle: () => void } | null>(null);

function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("useSidebar phải nằm trong SidebarProvider");
  return context;
}

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <SidebarContext value={{ open, toggle: () => setOpen(!open) }}>
      <div data-slot="sidebar-wrapper" className="flex min-h-dvh w-full bg-grouped">{children}</div>
    </SidebarContext>
  );
}

export function Sidebar({ children }: { children: ReactNode }) {
  if (!useSidebar().open) return null;
  return <div data-slot="sidebar" className="sticky top-3 my-3 ml-3 hidden h-[calc(100dvh-24px)] w-60 shrink-0 flex-col overflow-y-auto rounded-3xl bg-background md:flex">{children}</div>;
}

export function SidebarTrigger(props: ComponentProps<typeof Button>) {
  const { open, toggle } = useSidebar();
  return <Button variant="ghost" size="icon" aria-label="Menu quản trị" aria-expanded={open} onClick={toggle} {...props}><PanelLeft aria-hidden="true" className="size-5" /></Button>;
}

export const SidebarInset = ({ className, ...props }: ComponentProps<"div">) => <div data-slot="sidebar-inset" className={cn("flex min-w-0 flex-1 flex-col", className)} {...props} />;
export const SidebarHeader = ({ className, ...props }: ComponentProps<"div">) => <div className={cn("p-3", className)} {...props} />;
export const SidebarContent = ({ className, ...props }: ComponentProps<"div">) => <div className={cn("flex-1 p-3", className)} {...props} />;
export const SidebarFooter = ({ className, ...props }: ComponentProps<"div">) => <div className={cn("p-3", className)} {...props} />;
export const SidebarMenu = ({ className, ...props }: ComponentProps<"ul">) => <ul className={cn("flex flex-col gap-1", className)} {...props} />;

/** Đánh dấu mục đang mở bằng `aria-current="page"` trên thẻ con. */
export const SidebarMenuButton = ({ className, ...props }: ComponentProps<typeof Slot>) => (
  <Slot className={cn("flex min-h-11 w-full items-center gap-3 rounded-full px-4 font-medium hover:bg-muted aria-[current=page]:bg-primary/10 aria-[current=page]:font-semibold aria-[current=page]:text-primary [&>svg]:size-5 [&>svg]:shrink-0", className)} {...props} />
);
