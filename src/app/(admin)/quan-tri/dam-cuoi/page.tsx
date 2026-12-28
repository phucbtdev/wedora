import type { Metadata } from "next";
import { filtersSchema } from "@/features/admin/filters";
import { WeddingsPanel } from "@/features/admin/weddings-panel";

export const metadata: Metadata = { title: "Đám cưới" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return (
    <>
      <h1 className="mb-6 text-title font-semibold">Đám cưới</h1>
      <WeddingsPanel filters={filtersSchema.parse({ q: params.q, status: params["trang-thai"], page: params.trang })} />
    </>
  );
}
