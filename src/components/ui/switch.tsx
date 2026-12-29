import type { ComponentProps, ReactNode } from "react";

/** Công tắc kiểu iOS. Vẫn là ô đánh dấu thật, nên bàn phím và trình đọc màn hình dùng như thường. */
export function SwitchRow({ children, ...props }: { children: ReactNode } & Omit<ComponentProps<"input">, "type" | "className">) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4 font-medium">
      {children}
      <input
        type="checkbox"
        className="relative h-8 w-13 shrink-0 cursor-pointer appearance-none rounded-full bg-input shadow-[inset_0_1px_3px_rgb(35_26_31/0.25)] transition-colors before:absolute before:top-1 before:left-1 before:h-6 before:w-7 before:rounded-full before:glass-thumb before:transition-transform checked:bg-success checked:before:translate-x-4 motion-reduce:before:transition-none disabled:cursor-not-allowed disabled:opacity-45"
        {...props}
      />
    </label>
  );
}
