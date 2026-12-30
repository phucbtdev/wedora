/** Bỏ dấu và chữ hoa, để gõ không dấu vẫn tìm được. */
export const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/[đĐ]/g, "d").toLowerCase().trim();
