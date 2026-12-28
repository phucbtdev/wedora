"use client";

import * as SheetPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Sheet = SheetPrimitive.Root;

export function SheetContent({ className, children, side = "right", ...props }: ComponentProps<typeof SheetPrimitive.Content> & { side?: "left" | "right" }) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay className="fixed inset-0 z-40 bg-foreground/50" />
      <SheetPrimitive.Content data-slot="sheet-content" className={cn("fixed inset-y-0 z-50 flex w-[calc(100%-32px)] flex-col overflow-y-auto bg-background shadow-xl", side === "right" ? "right-0 max-w-md" : "left-0 max-w-72", className)} {...props}>
        {children}
        <SheetPrimitive.Close aria-label="Đóng" className="absolute top-3 right-3 grid size-11 place-items-center rounded-lg hover:bg-border"><X aria-hidden="true" className="size-5" /></SheetPrimitive.Close>
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}

export const SheetHeader = ({ className, ...props }: ComponentProps<"div">) => <div className={cn("flex flex-col gap-1 p-6 pr-16", className)} {...props} />;
export const SheetTitle = ({ className, ...props }: ComponentProps<typeof SheetPrimitive.Title>) => <SheetPrimitive.Title className={cn("text-xl font-semibold wrap-break-word", className)} {...props} />;
export const SheetDescription = ({ className, ...props }: ComponentProps<typeof SheetPrimitive.Description>) => <SheetPrimitive.Description className={cn("text-muted-foreground wrap-anywhere", className)} {...props} />;
