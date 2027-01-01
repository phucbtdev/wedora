import Link from "next/link";
import { LinkLoader } from "@/components/logo-loader";
import { shortDate } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { findTemplate } from "@/templates";
import { CoverScale } from "@/templates/cover-scale";
import { Countdown } from "./countdown";
import type { Couple } from "./repository";

// Nghiêng nhẹ như ảnh ghim trên tường. Tính theo số thứ tự để mỗi lần mở trang đều giống nhau.
const tilts = ["-rotate-2", "rotate-[1.5deg]", "-rotate-1", "rotate-2", "rotate-1", "-rotate-[1.5deg]", "rotate-[2.5deg]"];

export function CoupleCard({ couple: { slug, templateId, content }, index }: { couple: Couple; index: number }) {
  const { Cover } = findTemplate(templateId);
  const [groom, bride] = coverNames(content);
  return (
    <li className="w-[calc(var(--cover-w)*1px)] motion-safe:animate-wall-in" style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}>
      <Link href={`/${slug}`} prefetch={false} className="group block rounded-3xl">
        <LinkLoader />
        <span aria-hidden="true" className={`relative block transition-transform duration-300 motion-safe:group-hover:-translate-y-2 motion-safe:group-hover:rotate-0 ${tilts[index % tilts.length]}`}>
          <span className="block overflow-hidden rounded-3xl shadow-[0_2px_6px_rgb(35_26_31/0.16),0_20px_36px_-14px_rgb(35_26_31/0.5)]">
            <CoverScale><Cover content={content} eager={index < 4} /></CoverScale>
          </span>
          <Countdown date={content.date} badge />
        </span>
        <span className="mt-5 block text-center wrap-break-word">
          <span className="block text-xl leading-snug font-semibold group-hover:text-primary"><span className="inline-block max-w-full">{groom} <span className="text-primary">&</span></span> <span className="inline-block max-w-full">{bride}</span></span>
          <span className="mt-1 block text-sm text-muted-foreground">{shortDate(content.date)}<Countdown date={content.date} /></span>
        </span>
      </Link>
    </li>
  );
}
