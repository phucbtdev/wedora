import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full text-base whitespace-nowrap transition motion-safe:active:scale-97 disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        default: "glass-tint bg-primary font-semibold text-primary-foreground hover:bg-primary/90",
        outline: "glass-control font-medium text-foreground hover:brightness-95",
        /** Bước cuối của việc xoá không hoàn tác được */
        destructive: "glass-tint bg-destructive font-semibold text-primary-foreground hover:bg-destructive/90",
        ghost: "font-medium text-foreground hover:bg-foreground/5",
        /** Nút chính khi nằm trên nền đỏ mận */
        inverse: "glass-thumb font-semibold text-primary hover:brightness-95",
      },
      size: { default: "min-h-11 px-4", lg: "min-h-12 px-6", icon: "size-11" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
