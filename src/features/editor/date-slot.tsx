"use client";

import { useState } from "react";

type Props = { type: "date" | "time"; label: string; value: string; shown: string; className: string; onValue: (value: string) => void; onActive: (active: boolean) => void };

/**
 * Ngày hoặc giờ trên thiệp. Ô chọn thật nằm trong suốt đè lên chữ, nên bấm vào là mở thẳng bộ chọn của máy,
 * không có hộp nào ở giữa.
 */
export function DateSlot({ type, label, value, shown, className, onValue, onActive }: Props) {
  // Giữ phần đang gõ dở bằng bàn phím, như năm "0002" trước khi thành "2028", để không ghi vào thiệp.
  const [typing, setTyping] = useState<string | null>(null);

  return (
    <span className={`relative cursor-pointer focus-within:outline-2 focus-within:outline-current focus-within:outline-solid ${className}`}>
      {shown || (type === "date" ? "Thêm ngày" : "Thêm giờ")}
      <input
        type={type}
        aria-label={label}
        max={type === "date" ? "9999-12-31" : undefined}
        value={typing ?? value}
        className="absolute inset-0 size-full min-w-0 cursor-pointer appearance-none text-base opacity-0 [&::-webkit-calendar-picker-indicator]:hidden"
        onChange={(e) => {
          const next = e.target.value;
          setTyping(next);
          const unfinished = e.target.validity.badInput || (type === "date" && next !== "" && next < "1900");
          if (!unfinished) onValue(next);
        }}
        onFocus={() => onActive(true)}
        onBlur={() => {
          setTyping(null);
          onActive(false);
        }}
        onClick={(e) => {
          // Điện thoại tự mở bộ chọn khi chạm; gọi thêm ở đó sẽ mở hai lần. Máy tính thì chỉ mở khi bấm đúng biểu tượng lịch.
          if (!window.matchMedia("(pointer: fine)").matches) return;
          try {
            e.currentTarget.showPicker();
          } catch {
            // Trình duyệt cũ không có showPicker: vẫn gõ được bằng bàn phím.
          }
        }}
      />
    </span>
  );
}
