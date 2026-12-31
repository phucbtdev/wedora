import Link from "next/link";
import { LinkLoader } from "@/components/logo-loader";
import { findTemplate } from "@/templates";
import type { CatalogItem } from "@/templates/catalog";
import { filters, galleryHref, type Filter } from "./filters";

/** Độ nghiêng của từng tấm trong xấp, theo số tấm. */
const fans = [[], ["rotate-0"], ["-rotate-8", "rotate-8"], ["-rotate-12", "rotate-0", "rotate-12"]];

/** Xấp thiệp nhỏ mang màu thật của các mẫu trong nhóm. */
function Fan({ ids }: { ids: string[] }) {
  return (
    <span aria-hidden="true" className="flex h-9 items-center justify-center -space-x-1.5">
      {ids.map((id, i) => {
        const { background, names } = findTemplate(id).share;
        return (
          <span key={id} className={`grid h-8 w-5.5 place-items-center rounded-md ring-2 ring-background ${fans[ids.length]![i]}`} style={{ background }}>
            <span className="h-1 w-2.5 rounded-full" style={{ background: names }} />
          </span>
        );
      })}
    </span>
  );
}

/** Các ô chọn phong cách. Nhóm không còn mẫu nào đang hiện thì ẩn, trừ nhóm đang chọn. */
export function StyleFilter({ templates, current }: { templates: CatalogItem[]; current: Filter }) {
  const groups = (Object.keys(filters) as Filter[]).map((id) => ({ id, items: templates.filter(filters[id].test) })).filter((g) => g.items.length > 0 || g.id === current);
  return (
    <nav aria-label="Lọc theo phong cách" className="mt-6 w-full max-w-[760px]">
      <ul className="flex flex-wrap justify-center gap-1.5 min-[390px]:gap-2 sm:flex-nowrap">
        {groups.map(({ id, items }) => {
          // Tất cả thì lấy rải trong kho, để ba tấm không cùng một nhóm.
          const shown = id === "tat-ca" ? [items[0], items[Math.floor(items.length / 2)], items.at(-1)] : items.slice(0, 3);
          return (
            <li key={id} className="w-[calc((100%-1rem)/3)] sm:w-auto sm:flex-1">
              <Link href={galleryHref(id)} scroll={false} aria-current={id === current ? "page" : undefined} className="flex h-full flex-col items-center gap-1 rounded-2xl bg-background px-0.5 pt-2.5 pb-2 text-center text-sm font-medium whitespace-nowrap outline-offset-3 aria-[current]:bg-primary aria-[current]:font-semibold aria-[current]:text-primary-foreground">
                <Fan ids={[...new Set(shown.flatMap((t) => t?.id ?? []))]} />
                <span>{filters[id].label}<span className="sr-only">, {items.length} mẫu</span></span>
                <LinkLoader />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
