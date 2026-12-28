import type { ReactNode } from "react";
import { coverNames, type WeddingContent } from "@/lib/wedding-view";
import type { EditText } from "./shared/edit-text";
import { InvitationBody } from "./shared/invitation-body";
import type { InvitationTemplate } from ".";

/**
 * Toàn bộ một tấm thiệp: bìa và phần nội dung.
 * `edit` chỉ có trong trình sửa, để bấm vào chữ là sửa được.
 * `rsvp` do nơi dùng đưa vào, vì mẫu chỉ hiển thị chứ không gửi dữ liệu.
 */
export function Invitation({ template, content, rsvp, edit }: { template: InvitationTemplate; content: WeddingContent; rsvp?: ReactNode; edit?: EditText }) {
  const { Cover, theme } = template;
  return (
    <article aria-label={`Thiệp cưới ${coverNames(content).join(" và ")}`} className={`w-full overflow-hidden ${theme.page}`}>
      <Cover content={content} eager edit={edit} />
      <InvitationBody content={content} theme={theme} rsvp={rsvp} edit={edit} />
    </article>
  );
}
