import type { InvitationTemplate } from "@/templates";

/** Chia hết cho cả hai và ba cột, để hàng cuối không bị lẻ. */
export const PAGE_SIZE = 12;

/** Từ số mẫu này trở lên mới cần bộ lọc theo gói. */
export const FILTER_FROM = 7;

export const plans = {
  "tat-ca": { label: "Tất cả", test: () => true },
  "mien-phi": { label: "Miễn phí", test: (t: InvitationTemplate) => t.free },
  "tron-ven": { label: "Trọn vẹn", test: (t: InvitationTemplate) => !t.free },
};
export type Plan = keyof typeof plans;

export const readPlan = (value: unknown): Plan => (typeof value === "string" && Object.hasOwn(plans, value) ? (value as Plan) : "tat-ca");

export function galleryHref(plan: Plan, page = 1) {
  const query = new URLSearchParams();
  if (plan !== "tat-ca") query.set("goi", plan);
  if (page > 1) query.set("trang", String(page));
  return `/mau-thiep${query.size ? `?${query}` : ""}`;
}

export const planName = (t: InvitationTemplate) => (t.free ? "Miễn phí" : "Gói Trọn vẹn");
