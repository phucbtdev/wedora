"use client";

import Link from "next/link";
import { useState } from "react";
import { GoogleSignIn } from "@/features/publish/google-sign-in";
import { Button } from "@/components/ui/button";
import { TabBar } from "@/components/tab-bar";
import { setAccount, useAccount } from "./account-store";
import { signOut } from "./actions";

export function AccountPanel({ failed }: { failed: boolean }) {
  const account = useAccount();
  const [error, setError] = useState(false);

  if (account === "loading") return <p role="status">Đang kiểm tra tài khoản…</p>;
  if (account === "error") return <p role="alert">Không kết nối được máy chủ. Hãy kiểm tra mạng rồi tải lại trang.</p>;
  if (account.state === "unavailable") {
    return (
      <>
        <p>Wedora chưa mở đăng nhập. Bạn vẫn tạo và xem thử thiệp được, bản nháp lưu trên trình duyệt này.</p>
        <Button asChild className="self-start"><Link href="/tao-thiep">Tạo thiệp</Link></Button>
      </>
    );
  }
  if (account.state === "signed-out") {
    return (
      <>
        {failed && <p role="alert" className="font-medium text-destructive">Chưa đăng nhập được. Hãy thử lại.</p>}
        <p>Chỉ cặp đôi cần đăng nhập. Khách mời mở link là xem được thiệp ngay.</p>
        <GoogleSignIn />
      </>
    );
  }
  return (
    <>
      <p>Bạn đang dùng tài khoản {account.email}.</p>
      <div className="flex flex-wrap gap-3">
        <Button asChild><Link href="/tao-thiep">Mở trình sửa thiệp</Link></Button>
        {account.published && <Button asChild variant="outline"><Link href="/khach-moi">Khách mời</Link></Button>}
        {account.published?.visible && <Button asChild variant="outline"><Link href={`/${account.published.slug}`}>Xem thiệp</Link></Button>}
        <Button variant="outline" onClick={() => signOut().then(() => setAccount({ state: "signed-out" }), () => setError(true))}>Đăng xuất</Button>
      </div>
      {error && <p role="alert" className="text-destructive">Chưa đăng xuất được. Hãy kiểm tra mạng rồi thử lại.</p>}
      <div aria-hidden="true" className="h-12 md:hidden" />
      <TabBar />
    </>
  );
}
