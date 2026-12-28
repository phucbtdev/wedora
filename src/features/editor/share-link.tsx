"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ShareLink({ slug }: { slug: string }) {
  const [copied, setCopied] = useState("");
  const link = `${window.location.origin}/${slug}`;
  const copy = () => navigator.clipboard.writeText(link).then(() => setCopied("Đã sao chép"), () => setCopied("Hãy nhấn giữ link để sao chép"));
  return (
    <div className="rounded-xl bg-muted p-4">
      <p className="text-sm text-muted-foreground">Link gửi cho khách</p>
      <p className="font-semibold break-all select-all">{link}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button variant="outline" onClick={copy}><span aria-live="polite">{copied || "Sao chép link"}</span></Button>
        <Button asChild variant="outline"><a href={`/${slug}`} target="_blank" rel="noreferrer">Xem thiệp</a></Button>
      </div>
    </div>
  );
}
