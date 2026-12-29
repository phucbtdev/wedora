import { z } from "zod";
import { reasonKeys } from "@/lib/report-reasons";

export const statuses = { "tat-ca": "Tất cả", "dang-mo": "Đang mở", "tam-an": "Tạm ẩn", "chua-xuat-ban": "Chưa xuất bản", "bi-bao-cao": "Bị báo cáo", "dang-khoa": "Đang khoá" } as const;
export type Status = keyof typeof statuses;

/** Đọc từ URL lẫn từ server action, nên giá trị lạ thì về mặc định chứ không báo lỗi. */
export const filtersSchema = z.object({
  q: z.string().trim().max(200).catch(""),
  status: z.enum(Object.keys(statuses) as [Status, ...Status[]]).catch("tat-ca"),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});
export type Filters = z.infer<typeof filtersSchema>;

/** Việc quản trị làm được với một thiệp. Khoá thì phải có lý do để báo cho cặp đôi. */
export const moderationSchema = z.discriminatedUnion("change", [
  z.object({ id: z.uuid(), change: z.literal("lock"), reason: z.enum(reasonKeys) }),
  z.object({ id: z.uuid(), change: z.enum(["unlock", "unlist", "dismiss"]) }),
]);
export type Moderation = z.infer<typeof moderationSchema>;

export function weddingsHref({ q, status, page }: Filters) {
  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (status !== "tat-ca") query.set("trang-thai", status);
  if (page > 1) query.set("trang", String(page));
  return `/quan-tri/dam-cuoi${query.size ? `?${query}` : ""}`;
}

/** Bỏ dấu và chữ hoa, để gõ không dấu vẫn tìm được. */
export const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d").toLowerCase();

/** Tách ô tìm kiếm thành phần so với email, tên và đường link. Dán cả link thiệp vào cũng tìm được. */
export function readSearch(q: string) {
  if (q.includes("@")) return { email: q.toLowerCase(), name: "", slug: "" };
  const last = q.replace(/[?#].*$/, "").split("/").filter(Boolean).at(-1) ?? "";
  return {
    email: "",
    // Bỏ ký tự có nghĩa riêng trong câu truy vấn, như % _ " ( ) và dấu phẩy.
    name: q.includes("/") ? "" : q.normalize("NFC").replace(/[^\p{L}\p{N} .'-]/gu, " ").trim(),
    slug: fold(last).replace(/[^a-z0-9-]/g, ""),
  };
}
