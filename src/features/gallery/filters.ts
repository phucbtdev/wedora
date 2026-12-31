import { templateStyles, type TemplateStyle } from "@/templates/styles";

type Priced = { free: boolean };
type Styled = Priced & { style: TemplateStyle };

/** Chia hết cho hai, ba và bốn cột, để hàng cuối không bị lẻ. */
export const PAGE_SIZE = 24;

/** Từ số mẫu này trở lên mới cần bộ lọc. */
export const FILTER_FROM = 7;

const byStyle = (style: TemplateStyle) => ({ label: templateStyles[style], test: (t: Styled) => t.style === style });

export const filters = {
  "tat-ca": { label: "Tất cả", test: () => true },
  "truyen-thong": byStyle("traditional"),
  "nhe-nhang": byStyle("gentle"),
  "sang-trong": byStyle("elegant"),
  "ruc-ro": byStyle("vibrant"),
  "mien-phi": { label: "Miễn phí", test: (t: Styled) => t.free },
};
export type Filter = keyof typeof filters;

export const readFilter = (value: unknown): Filter => (typeof value === "string" && Object.hasOwn(filters, value) ? (value as Filter) : "tat-ca");

export function galleryHref(filter: Filter, page = 1) {
  const query = new URLSearchParams();
  if (filter !== "tat-ca") query.set("loc", filter);
  if (page > 1) query.set("trang", String(page));
  return `/mau-thiep${query.size ? `?${query}` : ""}`;
}

export const planName = (t: Priced) => (t.free ? "Miễn phí" : "Gói Trọn vẹn");
