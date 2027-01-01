import "server-only";
import { revalidatePath } from "next/cache";
import { after } from "next/server";

// Đường dẫn phải ghi cả tên nhóm `(marketing)`; thiếu nó thì Next.js không báo lỗi mà cũng không xoá gì.
const clear = () => revalidatePath("/(marketing)/cap-doi/[[...trang]]", "page");

/** Gọi sau mọi thay đổi có thể làm một thiệp vào, rời hoặc đổi trên trang Các cặp đôi; quên gọi là người lạ còn thấy thiệp đã gỡ. */
export function refreshCouples() {
  clear();
  // Nếu đúng lúc này có người mở trang, bản đang dựng dở còn chứa dữ liệu cũ và được lưu sau khi vừa xoá. Xoá lần nữa khi bản đó đã xong.
  after(async () => {
    await new Promise((done) => setTimeout(done, 3000));
    clear();
  });
}
