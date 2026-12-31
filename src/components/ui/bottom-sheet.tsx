"use client";

import * as Primitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useRef, useState, type ReactNode, type TouchEvent } from "react";

const CLOSE_AFTER = 90;

type Props = { open: boolean; onClose: () => void; title: string; children: ReactNode; /** Hộp thoại rộng trên máy tính, cho nội dung dạng lưới */ wide?: boolean; /** Nơi nhận con trỏ sau khi đóng */ onClosed: () => void };

/** Tấm trượt từ dưới lên trên điện thoại, kéo xuống để đóng; trên máy tính là hộp thoại giữa màn hình. */
export function BottomSheet({ open, onClose, title, children, wide = false, onClosed }: Props) {
  const start = useRef<number | null>(null);
  const [pulled, setPulled] = useState(0);
  const move = (e: TouchEvent) => start.current !== null && setPulled(Math.max(0, e.touches[0]!.clientY - start.current));
  const release = () => {
    start.current = null;
    if (pulled > CLOSE_AFTER) onClose();
    setPulled(0);
  };
  return (
    <Primitive.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Primitive.Portal>
        <Primitive.Overlay data-overlay="" className="fixed inset-0 z-40 bg-foreground/20 data-[state=closed]:pointer-events-none motion-safe:data-[state=closed]:animate-fade-out motion-safe:data-[state=open]:animate-fade-in" />
        <Primitive.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => { e.preventDefault(); onClosed(); }}
          // Chỉ lớp phủ mới đóng tấm. Nếu không, bấm mở lại khi tấm đang trượt xuống sẽ bị tính là bấm ra ngoài và đóng ngay.
          onPointerDownOutside={(e) => { if (!(e.detail.originalEvent.target as Element).closest("[data-overlay]")) e.preventDefault(); }}
          style={{ translate: pulled ? `0 ${pulled}px` : undefined }}
          className={`fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-4xl glass glass-thick motion-safe:data-[state=closed]:animate-sheet-down motion-safe:data-[state=open]:animate-sheet-up md:inset-0 md:m-auto md:h-fit md:rounded-4xl ${wide ? "md:w-[min(820px,calc(100vw-32px))]" : "md:w-[440px]"}`}
        >
          {/* Chỉ kéo được ở phần đầu, để phần nội dung dài vẫn cuộn bình thường. */}
          <div className="shrink-0 touch-none px-4 pt-2.5 pb-3 md:pt-4" onTouchStart={(e) => { start.current = e.touches[0]!.clientY; }} onTouchMove={move} onTouchEnd={release} onTouchCancel={release}>
            <div aria-hidden="true" className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-input md:hidden" />
            <div className="flex items-center justify-between gap-3 pl-1">
              <Primitive.Title className="min-w-0 text-xl font-semibold wrap-anywhere">{title}</Primitive.Title>
              <Primitive.Close aria-label="Đóng" className="grid size-11 shrink-0 place-items-center rounded-full glass-control"><X aria-hidden="true" className="size-5" /></Primitive.Close>
            </div>
          </div>
          <div className="flex flex-col gap-4 overflow-y-auto px-4 *:shrink-0 pb-[calc(24px+env(safe-area-inset-bottom))]">{children}</div>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
