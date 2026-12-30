import { CircleCheck, EyeOff, Globe, Lock, PencilLine } from "lucide-react";
import type { CSSProperties } from "react";
import type { PublishedWedding } from "@/features/publish/weddings";
import { coverNames } from "@/lib/wedding-view";
import { findTemplate } from "@/templates";
import { CoverScale } from "@/templates/cover-scale";
import type { Draft } from "./draft";

/** Hướng bay (x, y) của từng mảnh giấy khi xuất bản xong; mảnh chẵn trắng, mảnh lẻ hồng. */
const confetti = [[-92, -58], [-70, -104], [-34, -128], [6, -136], [40, -112], [62, -70], [-104, -14], [66, -24]] as const;

const states = {
  draft: { icon: PencilLine, text: "Chưa ai xem được" },
  live: { icon: Globe, text: "Khách đang xem được" },
  hidden: { icon: EyeOff, text: "Đang tạm ẩn" },
  locked: { icon: Lock, text: "Đang bị khoá" },
};

/** Nút xuất bản nằm cuối tấm, lời báo nằm đầu tấm, nên phải cuộn lên thì người dùng mới thấy. */
const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: "center" });

/** Đầu hộp xuất bản: thiệp của hai bạn nằm trong phong bì, xuất bản xong thì trượt ra. */
export function PublishHero({ draft, published = null, done = false }: { draft: Draft; published?: PublishedWedding | null; done?: boolean }) {
  const { Cover } = findTemplate(draft.templateId);
  const { icon: Icon, text } = states[!published ? "draft" : published.locked ? "locked" : published.visible ? "live" : "hidden"];
  const sent = done && !published?.locked;
  return (
    <div className="relative flex min-h-48 items-center gap-3 overflow-hidden rounded-4xl bg-primary py-5 pr-4 pl-5 text-primary-foreground">
      <div className="min-w-0 flex-1 wrap-anywhere">
        {done ? (
          <div ref={reveal} role="status">
            <CircleCheck aria-hidden="true" className="mb-2 size-8" />
            <p className="text-xl font-semibold">{sent ? "Thiệp đã lên mạng" : "Đã lưu nội dung mới"}</p>
            <p className="mt-1">{sent ? "Khách mở link là xem được ngay." : "Hãy nhắn Wedora để được mở khoá."}</p>
          </div>
        ) : (
          <>
            <p className="line-clamp-4 text-xl font-semibold">{coverNames(draft.content).join(" & ")}</p>
            <p className="mt-2 flex items-start gap-1.5 text-sm"><Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{text}</p>
          </>
        )}
      </div>
      <div aria-hidden="true" className="relative h-40 w-33 shrink-0 self-end">
        <span className="absolute inset-x-0 bottom-0 h-20 rounded-2xl bg-border" />
        {/* Cắt ở đáy phong bì, để mép thiệp không lòi ra bên dưới. */}
        <div className="absolute inset-x-0 -top-8 bottom-2 overflow-hidden">
          <div className={`absolute bottom-1 left-1/2 h-34 w-24 -translate-x-1/2 overflow-hidden rounded-t-lg transition-transform duration-700 ease-out motion-reduce:transition-none ${sent ? "-translate-y-2.5" : "translate-y-5"}`}>
            <CoverScale width={96}><Cover content={draft.content} /></CoverScale>
          </div>
        </div>
        <svg viewBox="0 0 132 80" className="absolute inset-x-0 bottom-0 h-20 w-full">
          <path d="M0 8 66 50 132 8V64a16 16 0 0 1-16 16H16A16 16 0 0 1 0 64Z" className="fill-background" />
          <path d="M5 75 52 41M127 75 80 41" className="fill-none stroke-border stroke-2" />
          <circle cx="66" cy="50" r="13" className="fill-tile-rose" />
          <path d="M66 57c-9-6-7-13-3-13 2 0 3 2 3 3 0-1 1-3 3-3 4 0 6 7-3 13Z" className="fill-background" />
        </svg>
        {sent && confetti.map(([x, y], i) => (
          <span key={i} className={`absolute top-20 left-1/2 size-2 opacity-0 motion-safe:animate-confetti ${i % 2 ? "rounded-full bg-tile-rose" : "rounded-xs bg-background"}`} style={{ "--fly": `${x}px ${y}px` } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}
