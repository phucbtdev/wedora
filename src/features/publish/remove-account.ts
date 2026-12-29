import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { deletePhotos, listPhotoKeys } from "./repository";

const BATCH = 100;

/**
 * Xoá hẳn tài khoản cùng mọi thiệp, ảnh, đường link và câu trả lời của khách. Nơi gọi phải kiểm tra quyền trước.
 * Tài khoản xoá sau cùng: hỏng giữa chừng thì vẫn còn đó, làm lại là xoá tiếp phần còn lại.
 */
export async function removeAccount(userId: string) {
  const db = createAdminClient();
  const owned = () => db.from("weddings");
  // Ẩn hết trước, để khách không thấy thiệp đang mất dần ảnh.
  const hidden = await owned().update({ is_visible: false }).eq("owner_id", userId);
  if (hidden.error) throw new Error(`Ẩn thiệp của tài khoản: ${hidden.error.message}`);
  for (;;) {
    const { data, error } = await owned().select("id").eq("owner_id", userId).limit(BATCH);
    if (error) throw new Error(`Đọc thiệp của tài khoản: ${error.message}`);
    if (data.length === 0) break;
    for (const { id } of data as { id: string }[]) {
      await deletePhotos(id, [...(await listPhotoKeys(id))]);
      const removed = await owned().delete().eq("id", id);
      if (removed.error) throw new Error(`Xoá đám cưới: ${removed.error.message}`);
    }
  }
  const { error } = await db.auth.admin.deleteUser(userId);
  if (error && error.status !== 404) throw new Error(`Xoá tài khoản: ${error.message}`);
}
