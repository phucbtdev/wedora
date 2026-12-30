"use client";

import { useGuestName } from "@/lib/guest-name";

/** Tên người nhận trên lời mời: có sẵn khi mở link riêng, hoặc do khách tự ghi khi mở link chung (`nameScope`). */
export function Greeting({ guest, nameScope, className }: { guest?: string; nameScope?: string; className: string }) {
  const written = useGuestName(nameScope);
  const name = guest || written;
  // Lời mời của cặp đôi thường đã có "Trân trọng kính mời", nên ở đây chỉ gửi tên.
  return name ? <p className="reveal mb-5 text-lg">Thân gửi<br /><strong className={`text-[26px] leading-tight font-normal wrap-break-word ${className}`}>{name}</strong></p> : null;
}
