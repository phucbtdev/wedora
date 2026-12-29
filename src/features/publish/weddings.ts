import type { Account } from "./actions";
import type { PublishedWedding } from "./repository";

export type { PublishedWedding };
type SignedIn = Extract<Account, { state: "signed-in" }>;

/** Tài khoản làm việc với nhiều thiệp: quản trị, hoặc người từng là quản trị và còn nhiều thiệp. */
export const managesMany = (account: SignedIn) => account.admin || account.weddings.length > 1;

/**
 * Thiệp đã xuất bản ứng với bản nháp trên máy. Tài khoản thường chỉ có một thiệp nên bản nháp nào cũng ứng với thiệp đó;
 * quản trị thì bản nháp lạ là một thiệp mới.
 */
export const weddingOfDraft = (account: SignedIn, weddingId: string | undefined): PublishedWedding | null =>
  account.weddings.find((w) => w.weddingId === weddingId) ?? (account.admin ? null : (account.weddings[0] ?? null));

/** Ghi thay đổi của một thiệp vào danh sách; thiệp vừa xuất bản lần đầu thì đứng đầu. */
export const withWedding = (account: SignedIn, next: PublishedWedding): SignedIn => ({
  ...account,
  weddings: account.weddings.some((w) => w.weddingId === next.weddingId) ? account.weddings.map((w) => (w.weddingId === next.weddingId ? next : w)) : [next, ...account.weddings],
});

export const withoutWedding = (account: SignedIn, weddingId: string): SignedIn => ({ ...account, weddings: account.weddings.filter((w) => w.weddingId !== weddingId) });
