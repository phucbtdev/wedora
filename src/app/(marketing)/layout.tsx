import type { ReactNode } from "react";
import { CoupleNamesProvider } from "@/components/couple-names";

/** Tên nhập thử được giữ khi chuyển giữa trang chủ, kho mẫu và trang xem thử. */
export default function MarketingLayout({ children }: { children: ReactNode }) {
  return <CoupleNamesProvider><div className="flow-root min-h-dvh bg-grouped">{children}</div></CoupleNamesProvider>;
}
