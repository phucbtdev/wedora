// Tách khỏi `schema.ts` để trang thiệp không phải tải Zod.
export const MAX_AUTHOR = 80;
export const MAX_WISH = 500;
/** Số lời chúc hiện mỗi lần trên thiệp. */
export const WISH_PAGE = 10;

/** Phần khách thấy trên thiệp. */
export type PublicWish = { id: string; author: string; message: string };
export type Wish = PublicWish & { shown: boolean; createdAt: string };
