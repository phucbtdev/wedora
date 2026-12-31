import { LayoutGrid } from "lucide-react";
import { planName } from "@/features/gallery/filters";
import type { WeddingContent } from "@/lib/wedding-view";
import type { InvitationTemplate } from "@/templates";
import { CoverScale } from "@/templates/cover-scale";

/** Mẫu đang dùng, tô bằng chính màu của mẫu. Bấm chỗ nào trên mảng màu cũng mở phần chọn mẫu. */
export function TemplateCard({ template, free, content, onChange }: { template: InvitationTemplate; free: boolean; content: WeddingContent; onChange: () => void }) {
  const { Cover, Ornament, share } = template;
  return (
    <section aria-label="Mẫu đang dùng" className="relative flex items-center gap-5 overflow-hidden py-5 pr-4 pl-6 sm:gap-8 sm:pl-9" style={{ background: share.background, color: share.text }}>
      <span aria-hidden="true" className="pointer-events-none absolute -right-2 bottom-5 origin-bottom-right scale-[2.4] opacity-12"><Ornament /></span>
      <div aria-hidden="true" className="shrink-0 -rotate-4 overflow-hidden rounded-2xl ring-3 ring-background/80"><CoverScale width={104}><Cover content={content} /></CoverScale></div>
      <div className="relative min-w-0 flex-1">
        <p className="text-sm">Mẫu đang dùng</p>
        <h2 className="text-title font-semibold" style={{ color: share.names }}>{template.name}</h2>
        <p className="text-sm">{planName({ free })}</p>
        <p className="mt-2 max-w-72 text-sm max-sm:hidden">{template.description}</p>
        <button type="button" onClick={onChange} className="mt-3 flex min-h-11 items-center gap-2 rounded-full bg-background px-4 font-medium text-foreground after:absolute after:-inset-x-96 after:-inset-y-96">
          <LayoutGrid aria-hidden="true" className="size-5 text-primary" />Đổi mẫu
        </button>
      </div>
    </section>
  );
}
