"use client";

import { Heart } from "lucide-react";
import { useSyncExternalStore } from "react";
import { daysUntil, todayInVietnam } from "@/lib/dates";

function countdown(today: string, date: string) {
  const days = daysUntil(today, date);
  if (days === null) return "";
  if (days === 0) return "Cưới hôm nay";
  return days > 0 ? `Còn ${days.toLocaleString("vi-VN")} ngày` : "Đã về chung nhà";
}

const still = () => () => {};

/** Trang được lưu sẵn, nên số ngày phải tính trên máy người xem, nếu không sẽ là số của hôm trang được lưu. */
export function Countdown({ date, badge = false }: { date: string; badge?: boolean }) {
  const today = useSyncExternalStore(still, todayInVietnam, () => "");
  const left = today && countdown(today, date);
  if (!left) return null;
  if (!badge) return <span className="sr-only">, {left}</span>;
  return <span className="absolute -top-5 -right-2 flex whitespace-nowrap items-center gap-1.5 rounded-full glass glass-thick px-3 py-1.5 text-sm font-semibold"><Heart className="size-3.5 fill-primary text-primary" />{left}</span>;
}
