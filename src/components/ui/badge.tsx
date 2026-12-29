import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-medium whitespace-nowrap [&>svg]:size-4", {
  variants: {
    variant: { success: "bg-success/10 text-success", warning: "bg-warning/10 text-warning", destructive: "bg-destructive/10 text-destructive", outline: "bg-grouped text-muted-foreground" },
  },
  defaultVariants: { variant: "outline" },
});

export const Badge = ({ className, variant, ...props }: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) => <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
