import type { Metadata } from "next";
import { studioFiltersSchema } from "@/features/admin/studio-filters";
import { StudiosPanel } from "@/features/admin/studios-panel";

export const metadata: Metadata = { title: "Studio" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return <StudiosPanel filters={studioFiltersSchema.parse({ q: params.q, view: params["trang-thai"], page: params.trang })} />;
}
