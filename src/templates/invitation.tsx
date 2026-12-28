import type { ReactNode } from "react";
import { coverNames, type WeddingContent } from "@/lib/wedding-view";
import { InvitationBody } from "./shared/invitation-body";
import type { InvitationTemplate } from ".";

/**
 * Toàn bộ một tấm thiệp: bìa và phần nội dung.
 * `rsvp` do nơi dùng đưa vào, vì mẫu chỉ hiển thị chứ không gửi dữ liệu.
 */
export function Invitation({ template, content, rsvp }: { template: InvitationTemplate; content: WeddingContent; rsvp?: ReactNode }) {
  const { Cover, theme } = template;
  return (
    <article aria-label={`Thiệp cưới ${coverNames(content).join(" và ")}`} className={`w-full overflow-hidden ${theme.page}`}>
      <Cover content={content} eager />
      <InvitationBody content={content} theme={theme} rsvp={rsvp} />
    </article>
  );
}
