import type { Metadata } from "next";
import { PaymentAccountPanel } from "@/features/admin/payment-account-panel";

export const metadata: Metadata = { title: "Nhận tiền" };

export default function Page() {
  return <PaymentAccountPanel />;
}
