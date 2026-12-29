import { Heart } from "lucide-react";
import Link from "next/link";
import { LinkLoader } from "@/components/logo-loader";
import { daysUntil, shortDate, todayInVietnam } from "@/lib/dates";
import { coverNames } from "@/lib/wedding-view";
import { findTemplate } from "@/templates";
import { CoverScale } from "@/templates/cover-scale";
import type { Couple } from "./repository";

function countdown(date: string) {
  const days = daysUntil(todayInVietnam(), date);
  if (days === null) return "";
  if (days === 0) return "Cưới hôm nay";
  return days > 0 ? `Còn ${days.toLocaleString("vi-VN")} ngày` : "Đã về chung nhà";
}

export function CoupleCard({ couple: { slug, templateId, content }, index }: { couple: Couple; index: number }) {
  const { Cover } = findTemplate(templateId);
  const [groom, bride] = coverNames(content);
  const left = countdown(content.date);
  return (
    <li className="w-[calc(var(--cover-w)*1px)] motion-safe:animate-wall-in" style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}>
      <Link href={`/${slug}`} prefetch={false} className="group block rounded-3xl">
        <LinkLoader />
        <span aria-hidden="true" className="block overflow-hidden rounded-3xl shadow-[0_2px_6px_rgb(35_26_31/0.10),0_14px_28px_-12px_rgb(35_26_31/0.35)] transition-transform duration-200 motion-safe:group-hover:-translate-y-1.5">
          <CoverScale><Cover content={content} eager={index < 3} /></CoverScale>
        </span>
        <span className="mt-4 block text-center wrap-break-word">
          <span className="block leading-snug font-semibold group-hover:text-primary md:text-xl"><span className="inline-block max-w-full">{groom} &</span> <span className="inline-block max-w-full">{bride}</span></span>
          {/* Ngày cưới đã có trên bìa, nhưng trình đọc màn hình bỏ qua bìa nên vẫn cần đọc ở đây. */}
          <span className="sr-only">{shortDate(content.date)}</span>
          {left && <span className="mt-1 flex items-center justify-center gap-1.5 text-sm text-muted-foreground"><Heart aria-hidden="true" className="size-3.5 fill-primary text-primary" />{left}</span>}
        </span>
      </Link>
    </li>
  );
}
