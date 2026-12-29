import "server-only";
import { currentUser, isAdmin } from "@/lib/supabase/user";

/** Ai cũng gọi thẳng được server action, nên từng hàm phải tự gọi hàm này chứ không dựa vào việc trang đã ẩn. */
export const currentAdmin = async () => {
  const user = await currentUser();
  return user && isAdmin(user) ? user : null;
};
