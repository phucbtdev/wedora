"use client";

import { CircleCheck, Gift } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { LogoLoader } from "@/components/logo-loader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { reloadAccount, useAccount } from "@/features/publish/account-store";
import { GoogleSignIn } from "@/features/publish/google-sign-in";
import { acceptClaim } from "./actions";
import { claimHref } from "./schema";

const block = "flex flex-col gap-4 rounded-4xl bg-background p-6";

/** Cặp đôi nhận thiệp studio đã làm. Phải bấm nhận, để mở nhầm link hay đăng nhập nhầm tài khoản thì chưa mất gì. */
export function ClaimPanel({ code, offer }: { code: string; /** null khi link đã dùng, đã huỷ hoặc hết hạn */ offer: { couple: string; studio: string } | null }) {
  const account = useAccount();
  // Nhận xong thì link hết hiệu lực và trang có thể tự vẽ lại với `offer` trống, nên giữ riêng tên để lời báo không biến mất.
  const [done, setDone] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const accept = () =>
    start(async () => {
      setError("");
      try {
        const result = await acceptClaim(code);
        if (!result.ok) return setError(result.message);
        setDone(offer?.couple || "cưới");
        reloadAccount();
      } catch {
        setError("Chưa nhận được thiệp. Hãy kiểm tra mạng rồi bấm lại.");
      }
    });

  if (done) {
    return (
      <div role="status" className={block}>
        <CircleCheck aria-hidden="true" className="size-10 text-success" />
        <div>
          <h2 className="text-xl font-semibold wrap-anywhere">Thiệp {done} đã là của bạn</h2>
          <p className="mt-1">Bạn sửa thiệp, xem khách trả lời và đọc lời chúc trong tài khoản này. Link đã gửi cho khách vẫn dùng được.</p>
        </div>
        <Button asChild size="lg"><Link href="/quan-ly-thiep">Mở thiệp của bạn</Link></Button>
      </div>
    );
  }
  if (!offer) {
    return (
      <div className={block}>
        <h2 className="text-xl font-semibold">Link này không còn dùng được</h2>
        <p>Link đã được dùng, đã huỷ hoặc hết hạn. Nếu bạn đã nhận thiệp, hãy mở trong tài khoản của mình; nếu chưa, hãy nhờ studio gửi link mới.</p>
        <Button asChild size="lg"><Link href="/quan-ly-thiep">Mở thiệp của tôi</Link></Button>
      </div>
    );
  }
  const { couple, studio } = offer;
  return (
    <div className={block}>
      <span aria-hidden="true" className="grid size-16 place-items-center rounded-3xl bg-primary/10 text-primary"><Gift className="size-8" /></span>
      <div>
        <h2 className="text-xl font-semibold wrap-anywhere">{couple}</h2>
        <p className="mt-1 wrap-anywhere">{studio ? `${studio} đã làm xong thiệp cưới cho hai bạn.` : "Thiệp cưới của hai bạn đã xong."} Nhận thiệp để tự sửa và xem khách nào sẽ đến.</p>
      </div>
      {account === "loading" ? <div role="status"><span className="sr-only">Đang kiểm tra tài khoản…</span><LogoLoader /><Skeleton className="h-12 rounded-full" /></div>
        : account === "error" ? <><p role="alert">Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.</p><Button variant="outline" onClick={() => window.location.reload()}>Thử lại</Button></>
        : account.state === "signed-in" ? (
          <>
            <Button size="lg" disabled={pending} onClick={accept}>{pending ? "Đang nhận thiệp…" : "Nhận thiệp"}</Button>
            <p className="text-sm text-muted-foreground wrap-anywhere">Thiệp sẽ nằm trong tài khoản {account.email}. Không đúng tài khoản? <Link href="/dang-nhap" className="font-medium text-primary underline underline-offset-4">Đăng xuất</Link> rồi mở lại link này.</p>
          </>
        ) : account.state === "signed-out" ? <GoogleSignIn next={claimHref(code)} /> : <p>Wedora chưa mở đăng nhập. Hãy quay lại sau.</p>}
      {error && <p role="alert" className="font-medium text-destructive">{error}</p>}
    </div>
  );
}
