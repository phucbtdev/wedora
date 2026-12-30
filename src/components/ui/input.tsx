import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const field =
  "w-full min-w-0 rounded-2xl border border-input bg-background px-4 text-base text-foreground aria-invalid:border-destructive";

// Safari trên iPhone tự vẽ ô ngày, giờ: rộng tràn khung, chữ nằm giữa và lệch lên trên. Tắt kiểu đó để giống các ô khác.
const dateField = "appearance-none text-left [&::-webkit-date-and-time-value]:m-0 [&::-webkit-date-and-time-value]:text-left [&::-webkit-date-and-time-value]:leading-[46px]";

export function Input({ className, type, ...props }: ComponentProps<"input">) {
  return <input type={type} className={cn(field, "h-12", (type === "date" || type === "time") && dateField, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(field, "min-h-28 py-3", className)} {...props} />;
}
