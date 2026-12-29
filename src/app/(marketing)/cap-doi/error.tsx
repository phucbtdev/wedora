"use client";

import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export default function ErrorPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-md px-6 py-16">
        <div role="alert" className="rounded-3xl bg-background p-6 text-center">
          <h1 className="text-xl font-semibold">Chưa mở được danh sách cặp đôi</h1>
          <p className="mt-2 mb-5 text-muted-foreground">Hãy kiểm tra mạng rồi thử lại.</p>
          <Button onClick={() => window.location.reload()}>Thử lại</Button>
        </div>
      </main>
    </>
  );
}
