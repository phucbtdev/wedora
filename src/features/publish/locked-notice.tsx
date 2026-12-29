import { Lock } from "lucide-react";
import { zaloLink } from "@/lib/site";

/** Báo cho chủ thiệp biết thiệp đang bị Wedora khoá, vì sao và làm gì để được mở lại. */
export function LockedNotice({ reason }: { reason: string }) {
  return (
    <div className="rounded-3xl bg-background p-5">
      <p className="flex items-center gap-2 font-semibold text-destructive"><Lock aria-hidden="true" className="size-5 shrink-0" />Wedora đã khoá thiệp này</p>
      <p className="mt-2">Lý do: {reason}.</p>
      <p className="mt-2 text-muted-foreground">Khách không xem được thiệp, nội dung và câu trả lời của khách vẫn còn. Bạn vẫn sửa và cập nhật được; sửa xong hãy nhắn Wedora để được xem lại.</p>
      {zaloLink && <a href={zaloLink} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">Nhắn Wedora qua Zalo</a>}
    </div>
  );
}
