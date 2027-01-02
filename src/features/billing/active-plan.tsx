"use client";

import { CircleCheck, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ServerSwitch } from "@/features/publish/listing-switch";
import { PUBLISH_STEP } from "@/lib/sign-in";
import { zaloLink } from "@/lib/site";
import { changeCredit, type PlanState } from "./actions";

/** Gói đang mở: bước nên làm tiếp và các lựa chọn chỉ gói này có. */
export function ActivePlan({ name, weddings, plan: p, quiet, onHideCredit }: { name: string; /** Số thiệp gói này cho tạo */ weddings: number; /** Bên dưới đang có đơn chờ chuyển tiền, nút chính nằm ở đó */ quiet: boolean; plan: Extract<PlanState, { state: "ready" }>; onHideCredit: (hide: boolean) => void }) {
  // Chờ Wedora dựng thiệp: việc cần làm là gửi thông tin, không phải tự xuất bản.
  const waitsForUs = p.plan === "assisted" && !(p.order?.plan === "assisted" && p.order.handedOver);
  return (
    <>
      <div className="flex flex-col gap-4 rounded-4xl bg-background p-6">
        <div>
          <CircleCheck aria-hidden="true" className="mb-3 size-10 text-success" />
          <h2 className="text-xl font-semibold wrap-anywhere">Gói {name} đang mở</h2>
          <p className="mt-1 wrap-anywhere">{waitsForUs ? "Hãy gửi Wedora ảnh cưới, thông tin hai gia đình, ngày giờ các lễ và danh sách khách. Dựng xong, thiệp sẽ nằm trong tài khoản này." : p.couple ? (weddings > 1 ? `Dùng chung cho mọi thiệp của bạn. Đã tạo ${p.used} trên ${weddings} thiệp.` : `Áp dụng cho thiệp ${p.couple}.`) : "Mọi mẫu thiệp đã mở cho bạn. Giờ bạn xuất bản được rồi."}</p>
        </div>
        {waitsForUs && zaloLink && <Button asChild size="lg" variant={quiet ? "outline" : "default"}><a href={zaloLink} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" className="size-5" />Gửi thông tin qua Zalo</a></Button>}
        <Button asChild size="lg" variant={waitsForUs || quiet ? "outline" : "default"}>{p.couple ? (weddings > 1 ? <Link href="/quan-ly-thiep">{p.used < weddings ? "Tạo thêm hoặc sửa thiệp" : "Quản lý thiệp"}</Link> : <Link href="/tao-thiep">Sửa thiệp</Link>) : <Link href={waitsForUs ? "/tao-thiep" : PUBLISH_STEP}>{waitsForUs ? "Tự sửa thiệp" : "Xuất bản thiệp"}</Link>}</Button>
      </div>
      {p.weddingId && (
        <ServerSwitch label="Ẩn dòng Tạo bằng Wedora" checked={p.hideCredit} change={(next) => changeCredit(next)} onChanged={onHideCredit}>
          <p className="text-sm text-muted-foreground">Dòng này nằm ở cuối mọi thiệp của bạn. Đổi xong là khách thấy ngay.</p>
        </ServerSwitch>
      )}
    </>
  );
}
