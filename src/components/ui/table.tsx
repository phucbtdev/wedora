import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Table = ({ className, ...props }: ComponentProps<"table">) => (
  <div data-slot="table-container" className="relative w-full overflow-x-auto"><table className={cn("w-full text-base", className)} {...props} /></div>
);
export const TableHeader = ({ className, ...props }: ComponentProps<"thead">) => <thead className={cn("bg-muted [&_tr]:border-b [&_tr]:border-border", className)} {...props} />;
export const TableBody = ({ className, ...props }: ComponentProps<"tbody">) => <tbody className={cn("[&_tr:last-child]:border-0", className)} {...props} />;
export const TableRow = ({ className, ...props }: ComponentProps<"tr">) => <tr className={cn("border-b border-border", className)} {...props} />;
export const TableHead = ({ className, ...props }: ComponentProps<"th">) => <th scope="col" className={cn("h-11 px-4 text-left align-middle text-sm font-medium whitespace-nowrap text-muted-foreground", className)} {...props} />;
export const TableCell = ({ className, ...props }: ComponentProps<"td">) => <td className={cn("px-4 py-2 align-middle", className)} {...props} />;
