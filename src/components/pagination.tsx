import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { pageNumbers } from "@/lib/paginate";

type Props = { page: number; pages: number; href: (page: number) => string; label: string };

const cell = "grid h-11 min-w-9 place-items-center rounded-full font-medium sm:min-w-11";

/** Không hiện gì khi chỉ có một trang. */
export function Pagination({ page, pages, href, label }: Props) {
  if (pages <= 1) return null;
  return (
    <nav aria-label={label}>
      <ul className="flex items-center justify-center gap-1">
        <li><Step to={page > 1 ? href(page - 1) : null} label="Trang trước"><ChevronLeft aria-hidden="true" className="size-5" /></Step></li>
        {pageNumbers(page, pages).map((n, i) => (
          <li key={n ?? `gap-${i}`}>
            {n === null ? (
              <span className={`${cell} text-muted-foreground`}>…</span>
            ) : (
              <Link href={href(n)} aria-label={`Trang ${n}`} aria-current={n === page ? "page" : undefined} className={`${cell} hover:bg-muted aria-[current]:bg-primary aria-[current]:text-primary-foreground`}>{n}</Link>
            )}
          </li>
        ))}
        <li><Step to={page < pages ? href(page + 1) : null} label="Trang sau"><ChevronRight aria-hidden="true" className="size-5" /></Step></li>
      </ul>
    </nav>
  );
}

function Step({ to, label, children }: { to: string | null; label: string; children: ReactNode }) {
  if (!to) return <span aria-hidden="true" className={`${cell} w-11 opacity-30`}>{children}</span>;
  return <Link href={to} aria-label={label} className={`${cell} w-11 hover:bg-muted`}>{children}</Link>;
}
