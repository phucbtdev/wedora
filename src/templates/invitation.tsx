import type { ReactNode } from "react";
import { coverNames, type WeddingContent } from "@/lib/wedding-view";
import type { EditText } from "./shared/edit-text";
import { InvitationBody } from "./shared/invitation-body";
import type { InvitationTemplate } from ".";

/**
 * Toàn bộ một tấm thiệp: bìa và phần nội dung.
 * `edit` chỉ có trong trình sửa, để bấm vào chữ là sửa được.
 * `coverAction` là nút đổi ảnh bìa, cũng chỉ có trong trình sửa.
 * `rsvp` do nơi dùng đưa vào, vì mẫu chỉ hiển thị chứ không gửi dữ liệu.
 */
export function Invitation({ template, content, rsvp, edit, coverAction }: { template: InvitationTemplate; content: WeddingContent; rsvp?: ReactNode; edit?: EditText; coverAction?: ReactNode }) {
  const { Cover, theme } = template;
  return (
    <article aria-label={`Thiệp cưới ${coverNames(content).join(" và ")}`} className={`w-full overflow-hidden ${theme.page}`}>
      <div className="relative">
        <Cover content={content} eager edit={edit} />
        {coverAction}
      </div>
      <InvitationBody content={content} theme={theme} rsvp={rsvp} edit={edit} />
    </article>
  );
}
