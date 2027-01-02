"use client";

import { useEffect, useEffectEvent } from "react";
import { orderMoved } from "./actions";
import type { Order } from "./repository";

const EVERY = 5_000;
/** Để quên tab thì thôi hỏi; bấm Kiểm tra lại hoặc tải lại trang vẫn thấy trạng thái mới. */
const GIVE_UP = 30 * 60_000;

/** Hỏi máy chủ tới khi đơn đổi trạng thái, để gói hiện ra ngay khi tiền vào. Chỉ hỏi khi người dùng đang nhìn trang. */
export function useOrderWatch(order: Pick<Order, "id" | "status"> | null, onMoved: () => void) {
  const moved = useEffectEvent(onMoved);
  const id = order?.id;
  const status = order?.status;
  useEffect(() => {
    if (!id) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const started = Date.now();
    const ask = async () => {
      // Mất mạng thì lần sau hỏi lại, không báo lỗi vì người dùng không bấm gì.
      const changed = document.visibilityState === "visible" && (await orderMoved(id, status).catch(() => false));
      if (!active) return;
      if (changed) moved();
      if (Date.now() - started < GIVE_UP) timer = setTimeout(ask, EVERY);
    };
    timer = setTimeout(ask, EVERY);
    return () => { active = false; clearTimeout(timer); };
  }, [id, status]);
}
