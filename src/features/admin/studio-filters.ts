import { z } from "zod";
import type { StudioStatus } from "@/features/studio/schema";

export const studioViews = { "cho-duyet": "Chờ duyệt", "dang-hoat-dong": "Đang hoạt động", "da-dong": "Đã đóng", "tat-ca": "Tất cả" } as const;
export type StudioView = keyof typeof studioViews;
export const statusesOf: Record<Exclude<StudioView, "tat-ca">, StudioStatus[]> = { "cho-duyet": ["pending"], "dang-hoat-dong": ["approved"], "da-dong": ["rejected", "suspended"] };

/** Đọc từ URL lẫn từ server action, nên giá trị lạ thì về mặc định chứ không báo lỗi. */
export const studioFiltersSchema = z.object({
  q: z.string().trim().max(200).catch(""),
  view: z.enum(Object.keys(studioViews) as [StudioView, ...StudioView[]]).catch("cho-duyet"),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});
export type StudioFilters = z.infer<typeof studioFiltersSchema>;

export function studiosHref({ q, view, page }: StudioFilters) {
  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (view !== "cho-duyet") query.set("trang-thai", view);
  if (page > 1) query.set("trang", String(page));
  return `/quan-tri/studio${query.size ? `?${query}` : ""}`;
}

const reason = z.string().trim().min(3, "Hãy ghi lý do, studio sẽ đọc được.").max(200, "Lý do dài quá 200 ký tự.");
/** Việc quản trị làm được với một studio. */
export const studioChangeSchema = z.discriminatedUnion("change", [
  z.object({ id: z.uuid(), change: z.literal("approved") }),
  z.object({ id: z.uuid(), change: z.enum(["rejected", "suspended"]), reason }),
  z.object({ id: z.uuid(), change: z.literal("credits"), credits: z.int("Số lượt phải là số nguyên.").min(1, "Số lượt ít nhất là 1.").max(1000, "Mỗi lần tặng nhiều nhất 1.000 lượt.") }),
]);
export type StudioChange = z.infer<typeof studioChangeSchema>;
