import Link from "next/link";

/** Cách duyệt nằm ở trang Khách mời, vì đổi là có hiệu lực ngay, không chờ cập nhật thiệp. */
export function WishSettings({ published }: { published: boolean }) {
  return (
    <>
      <p className="text-muted-foreground">Khách viết lời chúc ngay trên thiệp, không cần tài khoản. Lời chúc chỉ hiện cho mọi người thấy sau khi bạn duyệt ở trang Khách mời.</p>
      {published && <Link href="/khach-moi" className="flex min-h-11 items-center self-start font-medium text-primary underline underline-offset-4">Xem và duyệt lời chúc</Link>}
    </>
  );
}
