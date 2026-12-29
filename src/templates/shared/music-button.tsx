"use client";

import { useEffect, useRef, useState, type SyntheticEvent } from "react";

/** Bản đang phát, để bật bản này thì bản kia dừng. */
let playing: HTMLAudioElement | null = null;

const labels = { off: "Bật nhạc", loading: "Đang mở nhạc…", on: "Tắt nhạc", error: "Thử lại nhạc" } as const;

/** Nhạc chỉ tải và phát khi khách bấm nút này hoặc bấm mở thiệp, không bao giờ tự phát. */
export function MusicButton({ src, className }: { src: string; className: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState<keyof typeof labels>("off");

  const play = async (el: HTMLAudioElement) => {
    if (playing !== el) playing?.pause();
    playing = el;
    setState("loading");
    try {
      await el.play();
    } catch (e) {
      // AbortError là do vừa bấm tắt khi nhạc còn đang tải, không phải lỗi.
      setState(e instanceof DOMException && e.name === "AbortError" ? "off" : "error");
    }
  };

  // Nhạc có thể do màn mở thiệp bật, không qua nút này.
  const onPlaying = (e: SyntheticEvent<HTMLAudioElement>) => {
    if (playing !== e.currentTarget) playing?.pause();
    playing = e.currentTarget;
    setState("on");
  };

  useEffect(() => {
    // Khách bấm mở trước khi JavaScript tải xong thì nhạc đã chạy rồi, nút phải theo kịp.
    if (audio.current && !audio.current.paused) audio.current.dispatchEvent(new Event("playing"));
    let resume = false;
    // Khoá màn hình hoặc chuyển sang ứng dụng khác thì nhạc dừng, quay lại thì phát tiếp.
    const onVisibility = () => {
      const el = audio.current;
      if (!el) return;
      if (document.hidden) {
        resume = !el.paused;
        el.pause();
      } else if (resume) {
        resume = false;
        void play(el);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <>
      <audio ref={audio} src={src} preload="none" loop onPlay={() => setState("loading")} onPlaying={onPlaying} onPause={() => setState((s) => (s === "error" ? s : "off"))} onError={() => setState("error")} />
      <button
        type="button"
        className={`flex min-h-11 items-center gap-2 px-4 text-base ${className}`}
        onClick={() => {
          const el = audio.current;
          if (!el) return;
          // Sau khi mất mạng phải tải lại từ đầu: thẻ audio không tự thử lại, và vẫn coi như đang phát.
          if (state === "error") el.load();
          else if (!el.paused) return el.pause();
          void play(el);
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
          {state === "on" && <path d="M3 3l18 18" />}
        </svg>
        <span aria-live="polite">{labels[state]}</span>
      </button>
    </>
  );
}
