"use client";

import { Clock, MessageCircle, PauseCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FeatureList } from "@/components/feature-list";
import { LogoLoader } from "@/components/logo-loader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { reloadAccount } from "@/features/publish/account-store";
import { GoogleSignIn } from "@/features/publish/google-sign-in";
import { zaloLink } from "@/lib/site";
import { getStudioState, type StudioResult, type StudioState } from "./actions";
import { StudioCredits } from "./studio-credits";
import { StudioForm } from "./studio-form";

const block = "rounded-3xl bg-background p-5";
const NETWORK_ERROR = "Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.";

/** `fullName`: tên gói Trọn vẹn đang dùng, vì mỗi lượt có quyền bằng gói đó. */
export function StudioPanel({ fullName }: { fullName: string }) {
  const [studio, setStudio] = useState<StudioState | "loading" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getStudioState().then((s) => active && setStudio(s), () => active && setStudio("error"));
    return () => { active = false; };
  }, [attempt]);

  const run = async (task: () => Promise<StudioResult>) => {
    setPending(true);
    setError("");
    try {
      const result = await task();
      if (result.ok) setStudio(result.studio);
      else setError(result.message);
    } catch {
      setError(NETWORK_ERROR);
    }
    setPending(false);
  };
  // Tải lại cả tài khoản, để trang quản lý và hộp xuất bản biết số lượt mới.
  const reload = () => { setAttempt((n) => n + 1); reloadAccount(); };

  if (studio === "loading") return <div role="status"><span className="sr-only">Đang tải…</span><LogoLoader /><Skeleton className="h-96 rounded-4xl" /></div>;
  if (studio === "error") {
    return (
      <div role="alert" className={block}>
        <p>{NETWORK_ERROR}</p>
        <Button variant="outline" className="mt-3" onClick={() => { setStudio("loading"); reload(); }}>Thử lại</Button>
      </div>
    );
  }
  if (studio.state === "unavailable") return <p className={block}>Wedora chưa mở đăng ký studio. Hãy quay lại sau.</p>;
  if (studio.state === "admin") {
    return (
      <div className={`flex flex-col gap-4 ${block}`}>
        <p>Tài khoản quản trị tạo được mọi thiệp, không cần đăng ký studio.</p>
        <Button asChild size="lg"><Link href="/quan-tri/studio">Quản lý studio</Link></Button>
      </div>
    );
  }
  if (studio.state === "approved") return <StudioCredits studio={studio} pending={pending} error={error} run={run} onReload={reload} />;
  if (studio.state === "pending" || studio.state === "suspended") {
    const reason = studio.state === "suspended" ? studio.reason : "";
    const waiting = studio.state === "pending";
    return (
      <div className="flex flex-col gap-4">
        <div role="status" className="rounded-4xl bg-background p-6">
          <span aria-hidden="true" className="grid size-16 place-items-center rounded-3xl bg-warning/10 text-warning">{waiting ? <Clock className="size-8" /> : <PauseCircle className="size-8" />}</span>
          <h2 className="mt-4 text-xl font-semibold">{waiting ? "Wedora đang xem đăng ký của bạn" : "Tài khoản studio đang tạm dừng"}</h2>
          <p className="mt-1 wrap-anywhere">{waiting ? "Duyệt xong, giá theo lượt sẽ hiện ở trang này. Wedora có thể gọi vào số bạn đã để lại." : `Lý do: ${reason}. Thiệp đã tạo vẫn mở và số lượt còn lại vẫn giữ.`}</p>
        </div>
        {waiting && <Button asChild size="lg"><Link href="/tao-thiep">Làm thử một thiệp</Link></Button>}
        {zaloLink && <Button asChild size="lg" variant="outline"><a href={zaloLink} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" className="size-5" />Nhắn Zalo cho Wedora</a></Button>}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-4xl bg-primary p-6 text-primary-foreground">
        <h2 className="text-xl font-semibold text-balance">Tạo thiệp cho khách hàng của bạn</h2>
        <FeatureList className="mt-4" features={["Mua theo lượt với giá riêng, không phí hằng tháng", `Mỗi lượt là một thiệp đủ quyền như gói ${fullName}`, "Quản lý mọi thiệp ở một nơi", "Giao thiệp cho cặp đôi bằng một đường link"]} />
      </div>
      {studio.state === "rejected" && <p className={`wrap-anywhere ${block}`}><strong className="font-semibold">Đăng ký trước chưa được duyệt.</strong> Lý do: {studio.reason}. Bạn sửa thông tin rồi gửi lại được.</p>}
      {studio.state === "signed-out" ? (
        <div className={`flex flex-col gap-4 ${block}`}>
          <p>Đăng nhập trước, rồi điền vài thông tin để Wedora duyệt.</p>
          <GoogleSignIn next="/studio" />
        </div>
      ) : <StudioForm pending={pending} error={error} run={run} />}
    </div>
  );
}
