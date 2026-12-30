/** Số thứ mới chưa xem. Chữ cho trình đọc màn hình do nơi dùng đặt, vì mỗi chỗ một câu. */
export const CountBadge = ({ count, className = "" }: { count: number; className?: string }) =>
  count > 0 ? <span aria-hidden="true" className={`grid h-5.5 min-w-5.5 shrink-0 place-items-center rounded-full bg-primary px-1 text-sm leading-none font-semibold text-primary-foreground tabular-nums ${className}`}>{count > 99 ? "99+" : count}</span> : null;
