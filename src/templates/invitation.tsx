import { coverNames, type WeddingContent } from "@/lib/wedding";
import { InvitationBody } from "./shared/invitation-body";
import type { InvitationTemplate } from ".";

/** Toàn bộ một tấm thiệp: bìa và phần nội dung. */
export function Invitation({ template, content }: { template: InvitationTemplate; content: WeddingContent }) {
  const { Cover, theme } = template;
  return (
    <article aria-label={`Thiệp cưới ${coverNames(content).join(" và ")}`} className={`w-full overflow-hidden ${theme.page}`}>
      <Cover content={content} />
      <InvitationBody content={content} theme={theme} />
    </article>
  );
}
