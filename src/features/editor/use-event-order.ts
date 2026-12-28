import { useEffect, useRef, useState } from "react";
import { sortedEvents, type WeddingEvent } from "@/lib/wedding-view";

/**
 * Giữ nguyên thứ tự lễ trên thiệp trong lúc bộ chọn ngày giờ đang mở. Nếu lễ nhảy chỗ ngay khi ngày đổi,
 * ô đang chọn bị dời đi và điện thoại đóng bộ chọn giữa chừng.
 */
export function useEventOrder(events: WeddingEvent[]) {
  const [order, setOrder] = useState<string[]>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onActive = (active: boolean) => {
    clearTimeout(timer.current);
    if (active) setOrder((held) => held ?? sortedEvents(events).map((e) => e.id));
    // Chờ một nhịp để cú bấm vừa rời ô không trượt vì các lễ xếp lại dưới ngón tay.
    else timer.current = setTimeout(() => setOrder(undefined), 300);
  };
  return { order, onActive };
}
