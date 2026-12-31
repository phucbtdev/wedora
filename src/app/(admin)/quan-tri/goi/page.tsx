import type { Metadata } from "next";
import { orderFiltersSchema } from "@/features/admin/order-filters";
import { OrdersPanel } from "@/features/admin/orders-panel";
import { OverviewTabs } from "@/features/admin/overview-tabs";

export const metadata: Metadata = { title: "Gói và đơn" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return (
    <>
      <OverviewTabs current="/quan-tri/goi" />
      <h1 className="mb-4 text-title font-semibold">Gói và đơn</h1>
      <OrdersPanel filters={orderFiltersSchema.parse({ q: params.q, view: params["trang-thai"], page: params.trang })} />
    </>
  );
}
