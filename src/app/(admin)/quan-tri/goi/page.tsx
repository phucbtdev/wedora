import type { Metadata } from "next";
import { orderFiltersSchema } from "@/features/admin/order-filters";
import { OrdersPanel } from "@/features/admin/orders-panel";

export const metadata: Metadata = { title: "Đơn đăng ký gói" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return <OrdersPanel filters={orderFiltersSchema.parse({ q: params.q, view: params["trang-thai"], page: params.trang })} />;
}
