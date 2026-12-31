/** Gói của một đám cưới, xếp từ thấp đến cao. Trả một lần, không thu hằng tháng. */
export const planIds = ["free", "full", "assisted"] as const;
export type PlanId = (typeof planIds)[number];
export const paidPlanIds = ["full", "assisted"] as const;
export type PaidPlanId = (typeof paidPlanIds)[number];

/** Mức cao nhất quản trị đặt được. Mức ảnh phải bằng `MAX_PHOTOS` của trình sửa. */
export const planCeiling = { photos: 50, guests: 1000, months: 120 };

export type Plan = {
  id: PlanId;
  name: string;
  /** Câu giới thiệu dưới giá, có thể trống */
  note: string;
  price: number;
  /** Đang nhận đăng ký */
  open: boolean;
  /** Ảnh trong album */
  photos: number;
  /** Khách có link riêng */
  guests: number;
  /** Số tháng giữ thiệp sau ngày cưới */
  months: number;
  /** Quyền lợi ghi thêm, ngoài những dòng tự tính từ giới hạn */
  perks: string[];
};
export type Plans = Record<PlanId, Plan>;

/** Dùng khi quản trị chưa sửa gói, hoặc không đọc được cơ sở dữ liệu. */
export const defaultPlans: Plans = {
  free: { id: "free", name: "Miễn phí", note: "", price: 0, open: true, photos: 10, guests: 50, months: 6, perks: [] },
  full: { id: "full", name: "Trọn vẹn", note: "", price: 179_000, open: true, photos: 50, guests: 1000, months: 24, perks: [] },
  assisted: { id: "assisted", name: "Làm hộ", note: "", price: 379_000, open: true, photos: 50, guests: 1000, months: 24, perks: ["Wedora dựng thiệp cho bạn", "Nhập hộ danh sách khách", "Sửa thiệp theo ý bạn 2 lần", "Trao đổi trực tiếp qua Zalo"] },
};

export type PlanSetting = { plan_id: string; price: number; is_open: boolean; name: string | null; note: string | null; photos: number | null; guests: number | null; months: number | null; perks: string[] | null };

export function mergePlans(rows: PlanSetting[]): Plans {
  const merge = (id: PlanId): Plan => {
    const d = defaultPlans[id];
    const row = rows.find((r) => r.plan_id === id);
    return row ? { id, name: row.name ?? d.name, note: row.note ?? d.note, price: row.price, open: row.is_open, photos: row.photos ?? d.photos, guests: row.guests ?? d.guests, months: row.months ?? d.months, perks: row.perks ?? d.perks } : d;
  };
  return { free: merge("free"), full: merge("full"), assisted: merge("assisted") };
}

export const rankOf = (plan: PlanId) => planIds.indexOf(plan);

/** Số tiền phải trả để lên gói này. Đã mua gói thấp hơn thì chỉ trả phần chênh lệch. Trả về null khi không mua được. */
export function amountFor(plans: Plans, from: PlanId, to: PaidPlanId): number | null {
  if (!plans[to].open || rankOf(to) <= rankOf(from)) return null;
  const amount = plans[to].price - plans[from].price;
  return amount > 0 ? amount : null;
}

type Usage = { templateFree: boolean; templateName: string; photos: number };

/** Những thứ trong thiệp mà gói này không có, để nói rõ vì sao cần nâng gói. Trống là xuất bản được. */
export function overPlan(plan: Plan, { templateFree, templateName, photos }: Usage): string[] {
  return [plan.id === "free" && !templateFree && `mẫu ${templateName}`, photos > plan.photos && `${photos} ảnh cưới`].filter((x) => x !== false);
}

/** Gói rẻ nhất đang bán mà đủ cho thiệp này, null khi không có. */
export const planFor = (plans: Plans, from: PlanId, usage: Usage): PaidPlanId | null =>
  paidPlanIds.find((id) => amountFor(plans, from, id) !== null && overPlan(plans[id], usage).length === 0) ?? null;

const count = (n: number) => n.toLocaleString("vi-VN");
export const formatMoney = (amount: number) => `${count(amount)}đ`;

/** Các dòng quyền lợi để giới thiệu. Giới hạn luôn lấy từ con số đang áp dụng, nên lời quảng cáo không lệch với thực tế. */
export function featuresOf(plans: Plans, id: PlanId, freeTemplates: string[] = []): string[] {
  const p = plans[id];
  const limits = { photos: `${p.photos} ảnh cưới`, guests: `${count(p.guests)} khách có link riêng`, months: `Lưu thiệp ${p.months} tháng sau ngày cưới` };
  if (id === "assisted" && plans.full.open) {
    const more = (["photos", "guests", "months"] as const).filter((k) => p[k] > plans.full[k]).map((k) => limits[k]);
    return [`Mọi thứ của gói ${plans.full.name}`, ...more, ...p.perks];
  }
  const templates = id !== "free" ? "Tất cả các mẫu" : freeTemplates.length > 0 ? `Mẫu ${freeTemplates.join(", ")}` : "Các mẫu miễn phí";
  return [templates, limits.photos, limits.guests, ...(id === "free" ? [] : ["Tắt được dòng Tạo bằng Wedora"]), limits.months, ...p.perks];
}

const planSlugs: Record<PaidPlanId, string> = { full: "tron-ven", assisted: "lam-ho" };
export const planFromSlug = (slug: unknown): PaidPlanId | undefined => paidPlanIds.find((id) => planSlugs[id] === slug);
export const planHref = (plan?: PaidPlanId, weddingId?: string) => {
  const query = new URLSearchParams();
  if (plan) query.set("goi", planSlugs[plan]);
  if (weddingId) query.set("thiep", weddingId);
  return `/nang-cap${query.size > 0 ? `?${query}` : ""}`;
};
