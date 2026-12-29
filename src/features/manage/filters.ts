import type { PublishedWedding } from "@/features/publish/weddings";
import { pageOf } from "@/lib/paginate";

export const PAGE_SIZE = 20;

export const groups = {
  "": { label: "Đã xuất bản", test: () => true },
  "dang-mo": { label: "Đang mở", test: (w: PublishedWedding) => w.visible },
  "tam-an": { label: "Tạm ẩn", test: (w: PublishedWedding) => !w.visible && !w.locked },
  "cong-khai": { label: "Công khai", test: (w: PublishedWedding) => w.visible && w.listed },
} as const;
/** Bản nháp nằm trong trình duyệt chứ không trên máy chủ, nên là nhóm riêng. */
export const DRAFTS = "ban-nhap";
export type Group = keyof typeof groups | typeof DRAFTS;

const text = (a: string, b: string) => a.localeCompare(b, "vi");
/** `down`: chiều hay cần nhất khi vừa chọn cột này. */
export const sorts = {
  "cap-nhat": { label: "Cập nhật", down: true, compare: (a: PublishedWedding, b: PublishedWedding) => text(a.updatedAt, b.updatedAt) },
  ten: { label: "Cặp đôi", down: false, compare: (a: PublishedWedding, b: PublishedWedding) => text(a.couple, b.couple) },
  "ngay-cuoi": { label: "Ngày cưới", down: false, compare: (a: PublishedWedding, b: PublishedWedding) => text(a.date, b.date) },
  "tra-loi": { label: "Trả lời", down: true, compare: (a: PublishedWedding, b: PublishedWedding) => a.responses - b.responses },
} as const;
export type Sort = keyof typeof sorts;

export type View = { group: Group; sort: Sort; down: boolean; page: string | undefined };

/** Giá trị lạ trên URL thì về mặc định. */
export function readView(params: { get: (key: string) => string | null }): View {
  const group = params.get("nhom") ?? "";
  const sort = params.get("sap-xep") ?? "";
  const known = Object.hasOwn(sorts, sort) ? (sort as Sort) : "cap-nhat";
  const direction = params.get("chieu");
  return {
    group: Object.hasOwn(groups, group) || group === DRAFTS ? (group as Group) : "",
    sort: known,
    down: direction === "giam" ? true : direction === "tang" ? false : sorts[known].down,
    page: params.get("trang") ?? undefined,
  };
}

export function manageHref({ group, sort, down }: Omit<View, "page">, page = 1) {
  const query = new URLSearchParams();
  if (group) query.set("nhom", group);
  if (sort !== "cap-nhat") query.set("sap-xep", sort);
  if (down !== sorts[sort].down) query.set("chieu", down ? "giam" : "tang");
  if (page > 1) query.set("trang", String(page));
  return `/quan-ly-thiep${query.size ? `?${query}` : ""}`;
}

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d").toLowerCase().trim();

/** Tìm theo tên không cần gõ dấu, hoặc dán cả link thiệp. */
export function matches(w: { couple: string; slug?: string }, q: string) {
  const link = q.replace(/[?#].*$/, "").split("/").filter(Boolean).at(-1) ?? "";
  const byLink = fold(link) !== "" && (w.slug?.includes(fold(link)) ?? false);
  return byLink || (!q.includes("/") && fold(w.couple).includes(fold(q)));
}

export function arrange(weddings: PublishedWedding[], { group, sort, down, page }: View, q: string) {
  const inGroup = group === DRAFTS ? [] : weddings.filter(groups[group].test);
  const found = inGroup.filter((w) => !q.trim() || matches(w, q));
  const sorted = found.toSorted((a, b) => {
    // Chưa có ngày cưới thì luôn nằm cuối, xếp chiều nào cũng vậy.
    if (sort === "ngay-cuoi" && !a.date !== !b.date) return a.date ? -1 : 1;
    return sorts[sort].compare(a, b) * (down ? -1 : 1) || text(a.weddingId, b.weddingId);
  });
  const at = pageOf(sorted.length, page, PAGE_SIZE);
  return { ...at, total: sorted.length, items: sorted.slice(at.start, at.start + PAGE_SIZE) };
}
