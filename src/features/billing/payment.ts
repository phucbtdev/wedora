import "server-only";
import { banks } from "./banks";
import { readPaymentAccount, type OrderStatus } from "./repository";
import { readSepay } from "./sepay-repository";
import { vietQrImage } from "./vietqr";

export type Payment = { qr: string; bank: string; account: string; holder: string };

/** Cách trả tiền cho một đơn đang mở. `payment` trống khi không cần chuyển nữa, hoặc quản trị chưa nhập tài khoản nhận tiền. */
export async function paymentOf(order: { code: string; amount: number; status: OrderStatus } | null): Promise<{ payment: Payment | null; /** Gói sẽ tự mở khi tiền vào */ auto: boolean }> {
  if (order?.status !== "pending" && order?.status !== "reported") return { payment: null, auto: false };
  const [account, { enabled }] = await Promise.all([order.status === "pending" ? readPaymentAccount() : null, readSepay()]);
  return {
    auto: enabled,
    payment: account && { qr: await vietQrImage({ bin: account.bin, account: account.account, amount: order.amount, content: order.code }), bank: banks[account.bin] ?? "", account: account.account, holder: account.holder },
  };
}
