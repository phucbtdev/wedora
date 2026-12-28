"use client";

import { Copy } from "lucide-react";
import { ActionRow, rowAction } from "@/components/ui/grouped-list";
import { useCopyLink } from "./share-link";

export function CopyLinkRow({ slug }: { slug: string }) {
  const { state, copy } = useCopyLink(slug);
  return (
    <li>
      <button type="button" className={rowAction} onClick={copy}><ActionRow color="gold" icon={<Copy />}><span aria-live="polite">{state === "copied" ? "Đã sao chép link" : "Sao chép link thiệp"}</span></ActionRow></button>
      {state === "failed" && <p role="alert" className="px-4 pb-3">Trình duyệt chặn sao chép. Hãy nhấn giữ link này: <span className="font-semibold break-all select-all">{window.location.origin}/{slug}</span></p>}
    </li>
  );
}
