import { site } from "./site";

/** Gói của một đám cưới, xếp từ thấp đến cao. Trả một lần, không thu hằng tháng. */
export const planIds = ["free", "full", "assisted"] as const;
export type PlanId = (typeof planIds)[number];
export const paidPlanIds = ["full", "assisted"] as const;
export type PaidPlanId = (typeof paidPlanIds)[number];

/** `photos` là ảnh trong album, `guests` là khách có link riêng, `months` là thời gian giữ thiệp sau ngày cưới. */
export const plans: Record<PlanId, { name: string; photos: number; guests: number; months: number }> = {
  free: { name: "Miễn phí", photos: 10, guests: 50, months: 6 },
  full: { name: "Trọn vẹn", photos: 50, guests: 1000, months: 24 },
  assisted: { name: "Làm hộ", photos: 50, guests: 1000, months: 24 },
};

export const rankOf = (plan: PlanId) => planIds.indexOf(plan);

/** Giá và trạng thái bán do quản trị đặt. */
export type PlanOffer = { id: PaidPlanId; price: number; open: boolean };
export const defaultOffers: PlanOffer[] = [{ id: "full", price: 179_000, open: true }, { id: "assisted", price: 379_000, open: true }];

export type PlanSetting = { plan_id: string; price: number; is_open: boolean };
export const mergeOffers = (rows: PlanSetting[]): PlanOffer[] =>
  defaultOffers.map((d) => {
    const row = rows.find((r) => r.plan_id === d.id);
    return row ? { id: d.id, price: row.price, open: row.is_open } : d;
  });

/** Số tiền phải trả để lên gói này. Đã mua gói thấp hơn thì chỉ trả phần chênh lệch. Trả về null khi không mua được. */
export function amountFor(offers: PlanOffer[], from: PlanId, to: PaidPlanId): number | null {
  const offer = offers.find((o) => o.id === to);
  if (!offer?.open || rankOf(to) <= rankOf(from)) return null;
  const amount = offer.price - (offers.find((o) => o.id === from)?.price ?? 0);
  return amount > 0 ? amount : null;
}

/** Những thứ trong thiệp mà gói miễn phí không có, để nói rõ vì sao cần nâng gói. Trống là xuất bản được. */
export function overFree({ templateFree, templateName, photos }: { templateFree: boolean; templateName: string; photos: number }): string[] {
  return [!templateFree && `mẫu ${templateName}`, photos > plans.free.photos && `${photos} ảnh cưới`].filter((x) => x !== false);
}

export const formatMoney = (amount: number) => `${amount.toLocaleString("vi-VN")}đ`;

export const planHref = (plan?: PaidPlanId, weddingId?: string) => {
  const query = new URLSearchParams();
  if (plan) query.set("goi", planSlugs[plan]);
  if (weddingId) query.set("thiep", weddingId);
  return `/nang-cap${query.size > 0 ? `?${query}` : ""}`;
};
export const planSlugs: Record<PaidPlanId, string> = { full: "tron-ven", assisted: "lam-ho" };
export const planFromSlug = (slug: unknown): PaidPlanId | undefined => paidPlanIds.find((id) => planSlugs[id] === slug);

/** Quyền lợi để giới thiệu trên trang chủ và trang đăng ký. Chỉ ghi thứ đã có. */
export const paidFeatures: Record<PaidPlanId, string[]> = {
  full: ["Tất cả các mẫu", `${plans.full.photos} ảnh cưới`, `${plans.full.guests.toLocaleString("vi-VN")} khách có link riêng`, "Tắt được dòng Tạo bằng Wedora", `Lưu thiệp ${plans.full.months} tháng sau ngày cưới`],
  assisted: ["Mọi thứ của gói Trọn vẹn", "Wedora dựng thiệp cho bạn", "Nhập hộ danh sách khách", "Sửa thiệp theo ý bạn 2 lần", ...(site.zalo ? ["Trao đổi trực tiếp qua Zalo"] : [])],
};
