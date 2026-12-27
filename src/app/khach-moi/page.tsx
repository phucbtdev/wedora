import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { ResponsesPanel } from "@/features/rsvp/responses-panel";

export const metadata: Metadata = { title: "Khách trả lời", robots: { index: false } };

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="border-t border-border">
        <div className="mx-auto max-w-[960px] px-6 py-10">
          <h1 className="text-title font-semibold">Khách trả lời</h1>
          <ResponsesPanel />
        </div>
      </main>
    </>
  );
}
