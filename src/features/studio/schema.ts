import { z } from "zod";
import { formatMoney } from "@/lib/plans";

const phone = z.string().transform((s) => s.replace(/[\s.()-]/g, "").replace(/^\+?84(?=\d{9}$)/, "0")).pipe(z.string().regex(/^0\d{9}$/, "Số điện thoại có 10 chữ số, bắt đầu bằng 0."));

export const studioSchema = z.object({
  name: z.string().trim().min(2, "Hãy nhập tên studio hoặc đại lý.").max(60, "Tên dài quá 60 ký tự."),
  phone,
  area: z.string().trim().min(2, "Hãy nhập tỉnh hoặc thành phố.").max(60, "Khu vực dài quá 60 ký tự."),
  link: z.string().trim().max(200, "Link dài quá 200 ký tự. Hãy rút ngắn lại."),
});
export type StudioInput = z.infer<typeof studioSchema>;

export const studioStatuses = ["pending", "approved", "rejected", "suspended"] as const;
export type StudioStatus = (typeof studioStatuses)[number];

export type Pack = { id: number; credits: number; price: number; open: boolean };
export const packSchema = z.object({
  id: z.int().min(1).max(3),
  credits: z.int("Số lượt phải là số nguyên.").min(1, "Số lượt ít nhất là 1.").max(1000, "Số lượt nhiều nhất là 1.000."),
  price: z.int("Giá là số nguyên, ví dụ 790000.").min(1000, "Giá ít nhất là 1.000đ.").max(1_000_000_000, "Giá nhiều nhất là 1.000.000.000đ."),
  open: z.boolean(),
});

/** Giá tính ra cho một thiệp, để so các gói với nhau. */
export const perCredit = ({ price, credits }: Pick<Pack, "price" | "credits">) => `${formatMoney(Math.round(price / credits))} mỗi thiệp`;

export const claimCodeSchema = z.string().regex(/^[A-Za-z0-9_-]{24}$/);
export const claimHref = (code: string) => `/nhan-thiep/${code}`;
/** Số ngày link nhận thiệp còn dùng được. */
export const CLAIM_DAYS = 30;
