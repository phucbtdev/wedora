import type { Account } from "./actions";
import type { PublishedWedding } from "./repository";

export type { PublishedWedding };
type SignedIn = Extract<Account, { state: "signed-in" }>;

export const newsOf = ({ news }: Pick<PublishedWedding, "news">) => news.answers + news.wishes;
export const totalNews = (account: SignedIn) => account.weddings.reduce((n, w) => n + newsOf(w), 0);

/** Có nhiều thiệp thì vào thẳng thiệp đang có tin mới, để số báo ở menu và trang mở ra khớp nhau. */
export function guestsHref(account: SignedIn) {
  const fresh = account.weddings.length > 1 && account.weddings.find((w) => newsOf(w) > 0);
  return fresh ? `/khach-moi?thiep=${fresh.weddingId}` : "/khach-moi";
}

/** Số thiệp gói này cho tạo. */
const allowance = ({ billing }: SignedIn) => billing.plans[billing.plan].weddings;

/** Còn tạo thêm được thiệp. Chỉ để hiện nút; máy chủ vẫn tự kiểm tra. */
export const canCreate = (account: SignedIn) => account.admin || (account.billing.studio ? account.billing.studio.credits > 0 : account.weddings.length < allowance(account));

/** "Còn 8 lượt tạo thiệp" với studio, "Đã tạo 1 trên 2 thiệp" với người mua gói; trống khi không có gì để đếm: quản trị không giới hạn, hoặc gói chỉ có một thiệp. */
export const usageOf = (account: SignedIn) => account.billing.studio ? `Còn ${account.billing.studio.credits.toLocaleString("vi-VN")} lượt tạo thiệp` : (account.admin || (allowance(account) === 1 && account.weddings.length < 2) ? "" : `Đã tạo ${account.weddings.length} trên ${allowance(account)} thiệp`);

/** Tài khoản đang làm việc với nhiều thiệp. */
export const managesMany = (account: SignedIn) => account.admin || account.billing.studio !== null || account.weddings.length > 1;

/**
 * Thiệp đã xuất bản ứng với bản nháp trên máy. Còn tạo thêm được thì bản nháp lạ là một thiệp mới;
 * tài khoản chỉ có một thiệp thì bản nháp nào cũng ứng với thiệp đó, và hộp xuất bản sẽ hỏi giữ bản nào.
 */
export const weddingOfDraft = (account: SignedIn, weddingId: string | undefined): PublishedWedding | null =>
  account.weddings.find((w) => w.weddingId === weddingId) ?? (canCreate(account) || managesMany(account) ? null : (account.weddings[0] ?? null));

/** Ghi thay đổi của một thiệp vào danh sách; thiệp vừa xuất bản lần đầu thì đứng đầu. */
export const withWedding = (account: SignedIn, next: PublishedWedding): SignedIn => ({
  ...account,
  weddings: account.weddings.some((w) => w.weddingId === next.weddingId) ? account.weddings.map((w) => (w.weddingId === next.weddingId ? next : w)) : [next, ...account.weddings],
});

export const withoutWedding = (account: SignedIn, weddingId: string): SignedIn => ({ ...account, weddings: account.weddings.filter((w) => w.weddingId !== weddingId) });
