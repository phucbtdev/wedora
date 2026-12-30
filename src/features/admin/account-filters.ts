import { z } from "zod";
import { fold } from "@/lib/fold";

export const accountStatuses = { "tat-ca": "Tất cả", "quan-tri": "Quản trị", "dang-khoa": "Đang khoá" } as const;
export type AccountStatus = keyof typeof accountStatuses;

/** Đọc từ URL lẫn từ server action, nên giá trị lạ thì về mặc định chứ không báo lỗi. */
export const accountFiltersSchema = z.object({
  q: z.string().trim().max(200).catch(""),
  status: z.enum(Object.keys(accountStatuses) as [AccountStatus, ...AccountStatus[]]).catch("tat-ca"),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});
export type AccountFilters = z.infer<typeof accountFiltersSchema>;

export function accountsHref({ q, status, page }: AccountFilters) {
  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (status !== "tat-ca") query.set("trang-thai", status);
  if (page > 1) query.set("trang", String(page));
  return `/quan-tri/tai-khoan${query.size ? `?${query}` : ""}`;
}

type Matchable = { name: string; email: string; admin: boolean; locked: boolean };

export const matches = (a: Matchable, { q, status }: Pick<AccountFilters, "q" | "status">) =>
  (status === "tat-ca" || (status === "quan-tri" ? a.admin : a.locked)) && [a.name, a.email].some((s) => fold(s).includes(fold(q)));

export const changeSchema = z.object({ id: z.uuid(), change: z.enum(["lock", "unlock", "grant", "revoke", "delete"]) });
export type AccountChange = z.infer<typeof changeSchema>["change"];

/** Lý do không cho đổi, hoặc rỗng. Không tự khoá hay tự bỏ quyền, nên lúc nào cũng còn ít nhất một quản trị vào được. */
export function refusal(change: AccountChange, target: { admin: boolean; locked: boolean; self: boolean }) {
  if (target.self) return "Bạn không tự khoá, xoá hay đổi quyền của chính mình được. Hãy nhờ một quản trị khác.";
  if (change === "lock" && target.admin) return "Tài khoản này đang có quyền quản trị. Hãy bỏ quyền trước rồi khoá.";
  if (change === "delete" && target.admin) return "Tài khoản này đang có quyền quản trị. Hãy bỏ quyền trước rồi xoá.";
  if (change === "grant" && target.locked) return "Tài khoản này đang bị khoá. Hãy mở khoá trước rồi cấp quyền.";
  return "";
}
