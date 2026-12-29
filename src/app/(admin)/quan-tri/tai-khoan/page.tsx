import type { Metadata } from "next";
import { accountFiltersSchema } from "@/features/admin/account-filters";
import { AccountsPanel } from "@/features/admin/accounts-panel";

export const metadata: Metadata = { title: "Tài khoản" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return (
    <>
      <h1 className="mb-6 text-title font-semibold">Tài khoản</h1>
      <AccountsPanel filters={accountFiltersSchema.parse({ q: params.q, status: params["trang-thai"], page: params.trang })} />
    </>
  );
}
