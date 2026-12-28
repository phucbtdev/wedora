import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Card = ({ className, ...props }: ComponentProps<"div">) => <div data-slot="card" className={cn("flex flex-col gap-3 rounded-xl border border-border bg-background py-5", className)} {...props} />;
export const CardHeader = ({ className, ...props }: ComponentProps<"div">) => <div data-slot="card-header" className={cn("flex flex-col gap-1 px-5", className)} {...props} />;
export const CardTitle = ({ className, ...props }: ComponentProps<"div">) => <div data-slot="card-title" className={cn("text-title font-semibold tabular-nums", className)} {...props} />;
export const CardDescription = ({ className, ...props }: ComponentProps<"div">) => <div data-slot="card-description" className={cn("text-base text-muted-foreground", className)} {...props} />;
export const CardFooter = ({ className, ...props }: ComponentProps<"div">) => <div data-slot="card-footer" className={cn("px-5 text-sm text-muted-foreground", className)} {...props} />;
