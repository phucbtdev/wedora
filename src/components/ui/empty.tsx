import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Empty = ({ className, ...props }: ComponentProps<"div">) => <div data-slot="empty" className={cn("flex flex-col items-center gap-4 rounded-3xl bg-background px-6 py-12 text-center", className)} {...props} />;
export const EmptyMedia = ({ className, ...props }: ComponentProps<"div">) => <div aria-hidden="true" className={cn("grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary [&_svg]:size-6", className)} {...props} />;
export const EmptyTitle = ({ className, ...props }: ComponentProps<"p">) => <p className={cn("text-xl font-semibold", className)} {...props} />;
export const EmptyDescription = ({ className, ...props }: ComponentProps<"p">) => <p className={cn("max-w-sm text-muted-foreground", className)} {...props} />;
