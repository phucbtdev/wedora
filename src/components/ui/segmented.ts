/**
 * Thanh chọn kiểu iOS. Dùng cho nút (`aria-pressed`), link (`aria-current`) và ô chọn (`has-checked`).
 * Mục đang chọn khác cả nền, màu chữ và độ đậm.
 */
export const segmentedTrack = "grid auto-cols-fr grid-flow-col rounded-full bg-border p-1";
export const segment =
  "flex min-h-11 items-center justify-center gap-1.5 rounded-full px-1.5 text-center font-medium aria-pressed:bg-background aria-pressed:font-semibold aria-pressed:text-primary aria-[current]:bg-background aria-[current]:font-semibold aria-[current]:text-primary has-checked:bg-background has-checked:font-semibold has-checked:text-primary";
