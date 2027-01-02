import { z } from "zod";
import { planCeiling, planIds, type Plans } from "@/lib/plans";

const limit = (what: string, max: number) => z.int(`${what} phải là số nguyên.`).min(1, `${what} ít nhất là 1.`).max(max, `${what} nhiều nhất là ${max.toLocaleString("vi-VN")}.`);

export const planSchema = z
  .object({
    id: z.enum(planIds),
    name: z.string().trim().min(1, "Hãy nhập tên gói.").max(20, "Tên gói dài quá 20 ký tự."),
    note: z.string().trim().max(100, "Câu giới thiệu dài quá 100 ký tự."),
    price: z.int("Giá là số nguyên, ví dụ 179000."),
    open: z.boolean(),
    weddings: limit("Số thiệp", planCeiling.weddings),
    photos: limit("Số ảnh", planCeiling.photos),
    guests: limit("Số khách", planCeiling.guests),
    months: limit("Số tháng lưu thiệp", planCeiling.months),
    perks: z.array(z.string().trim().max(60, "Mỗi quyền lợi dài nhất 60 ký tự.")).transform((all) => all.filter(Boolean)).pipe(z.array(z.string()).max(8, "Ghi thêm nhiều nhất 8 quyền lợi.")),
  })
  .transform((p) => (p.id === "free" ? { ...p, price: 0, open: true } : p))
  .refine((p) => p.id === "free" || (p.price >= 1000 && p.price <= 100_000_000), "Giá phải từ 1.000đ đến 100.000.000đ.");

/** Gói cao phải đắt hơn và không kém gói thấp, vì nâng gói chỉ trả phần chênh lệch. Trả về câu báo lỗi, trống là hợp lệ. */
export function planConflict({ free, full, assisted }: Plans): string {
  if (new Set([free, full, assisted].map((p) => p.name.toLocaleLowerCase("vi"))).size < 3) return "Hai gói đang trùng tên. Hãy đặt tên khác nhau.";
  if (assisted.price <= full.price) return `Giá gói ${assisted.name} phải cao hơn gói ${full.name}, vì nâng gói chỉ trả phần chênh lệch.`;
  for (const [low, high] of [[free, full], [full, assisted]] as const) {
    if (high.weddings < low.weddings || high.photos < low.photos || high.guests < low.guests || high.months < low.months) return `Số thiệp, số ảnh, số khách và số tháng của gói ${high.name} không được thấp hơn gói ${low.name}.`;
  }
  return "";
}
