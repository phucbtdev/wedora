// So bằng chữ được vì máy chủ luôn trả về giờ UTC cùng một dạng.
export const isNew = (at: string | null, seenAt: string) => at !== null && at > seenAt;
