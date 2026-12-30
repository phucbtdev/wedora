"use client";

import Link from "next/link";
import { LogoLoader } from "@/components/logo-loader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccount } from "@/features/publish/account-store";
import { signInHref } from "@/lib/sign-in";
import { ManagePanel } from "./manage-panel";

const title = <h1 className="mb-4 flex min-h-11 items-center pl-1 text-title font-semibold">Quản lý thiệp</h1>;

export const ManageLoading = () => (
  <>
    {title}
    <div role="status" className="flex flex-col gap-3"><span className="sr-only">Đang tải danh sách thiệp…</span><LogoLoader />{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16 rounded-3xl" />)}</div>
  </>
);

/** Các trạng thái trước khi có danh sách: đang tải, lỗi, chưa đăng nhập. */
export function ManagePage() {
  const account = useAccount();
  if (account === "loading") return <ManageLoading />;
  if (account !== "error" && account.state === "signed-in") return <ManagePanel account={account} />;
  const failed = account === "error";
  return (
    <>
      {title}
      <div role={failed ? "alert" : undefined} className="flex flex-col items-start gap-4 rounded-3xl bg-background p-5">
        <p>{failed ? "Không tải được danh sách thiệp. Hãy kiểm tra mạng rồi thử lại." : account.state === "unavailable" ? "Wedora chưa mở phần này." : "Hãy đăng nhập để quản lý thiệp của bạn."}</p>
        {failed ? <Button onClick={() => window.location.reload()}>Thử lại</Button> : <Button asChild><Link href={signInHref("/quan-ly-thiep")}>Đăng nhập</Link></Button>}
      </div>
    </>
  );
}
