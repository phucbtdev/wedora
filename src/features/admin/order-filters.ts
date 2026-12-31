import { z } from "zod";
import { paidPlanIds } from "@/lib/plans";

export const orderViews = { "cho-kiem-tra": "Chờ kiểm tra", "chua-chuyen": "Chưa chuyển", "da-mo": "Đã mở gói", "da-huy": "Đã huỷ", "thu-hoi": "Đã thu hồi", "tat-ca": "Tất cả" } as const;
export type OrderView = keyof typeof orderViews;

/** Đọc từ URL lẫn từ server action, nên giá trị lạ thì về mặc định chứ không báo lỗi. */
export const orderFiltersSchema = z.object({
  q: z.string().trim().max(200).catch(""),
  view: z.enum(Object.keys(orderViews) as [OrderView, ...OrderView[]]).catch("cho-kiem-tra"),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});
export type OrderFilters = z.infer<typeof orderFiltersSchema>;

export function ordersHref({ q, view, page }: OrderFilters) {
  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (view !== "cho-kiem-tra") query.set("trang-thai", view);
  if (page > 1) query.set("trang", String(page));
  return `/quan-tri/goi${query.size ? `?${query}` : ""}`;
}

/** Việc quản trị làm được với một đơn. */
export const orderChangeSchema = z.discriminatedUnion("change", [
  z.object({ id: z.uuid(), change: z.enum(["confirm", "reject", "refund"]) }),
  z.object({ id: z.uuid(), change: z.literal("handOver"), weddingId: z.uuid() }),
]);
export type OrderChange = z.infer<typeof orderChangeSchema>;

/** Tên chủ tài khoản trên sao kê là chữ in hoa không dấu. */
const plainUpper = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "D").toUpperCase().replace(/\s+/g, " ").trim();

export const billingSettingsSchema = z
  .object({
    offers: z.array(z.object({ id: z.enum(paidPlanIds), price: z.int("Giá là số nguyên, ví dụ 179000.").min(1000, "Giá thấp nhất là 1.000đ.").max(100_000_000, "Giá cao nhất là 100.000.000đ."), open: z.boolean() })).length(paidPlanIds.length),
    /** null là chưa nhập: khách nhận thông tin chuyển khoản qua Zalo */
    account: z
      .object({
        bin: z.string().regex(/^\d{6}$/, "Hãy chọn ngân hàng."),
        account: z.string().transform((s) => s.replace(/[\s.-]/g, "").toUpperCase()).pipe(z.string().regex(/^[A-Z0-9]{4,19}$/, "Số tài khoản có từ 4 đến 19 chữ số, không dấu cách.")),
        holder: z.string().transform(plainUpper).pipe(z.string().min(2, "Hãy nhập tên chủ tài khoản.").max(60, "Tên chủ tài khoản dài quá 60 ký tự.")),
      })
      .nullable(),
  })
  // Khách đã mua Trọn vẹn chỉ trả phần chênh khi lên Làm hộ, nên giá không được bằng hay thấp hơn.
  .refine((s) => s.offers.find((o) => o.id === "assisted")!.price > s.offers.find((o) => o.id === "full")!.price, "Giá gói Làm hộ phải cao hơn gói Trọn vẹn.");
export type BillingSettings = z.infer<typeof billingSettingsSchema>;
