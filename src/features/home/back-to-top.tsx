"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { zaloLink } from "@/lib/site";

/** Nút về đầu trang, nằm trên nút hỗ trợ, chỉ hiện khi đã cuộn qua hết màn hình đầu. */
export function BackToTop() {
  const firstScreen = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // Theo dõi một mốc thay vì từng lần cuộn, để điện thoại yếu không bị giật.
    const observer = new IntersectionObserver(([entry]) => setShown(!entry!.isIntersecting));
    observer.observe(firstScreen.current!);
    return () => observer.disconnect();
  }, []);

  const goUp = () => {
    window.scrollTo({ top: 0 });
    // Nút sắp ẩn đi, nên chuyển vị trí bàn phím lên đầu trang luôn.
    document.querySelector<HTMLElement>("[data-site-header] a")?.focus({ preventScroll: true });
  };

  return (
    <>
      <span ref={firstScreen} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-dvh w-px" />
      <button
        type="button"
        aria-label="Lên đầu trang"
        title="Lên đầu trang"
        onClick={goUp}
        className={`fixed right-4 ${zaloLink ? "bottom-[calc(76px+env(safe-area-inset-bottom))] md:bottom-[84px]" : "bottom-[calc(16px+env(safe-area-inset-bottom))] md:bottom-6"} z-20 grid size-12 place-items-center rounded-full glass glass-thick transition-[opacity,visibility] motion-reduce:transition-none md:right-6 ${shown ? "" : "invisible opacity-0"}`}
      >
        <ArrowUp aria-hidden="true" className="size-5.5" />
      </button>
    </>
  );
}
