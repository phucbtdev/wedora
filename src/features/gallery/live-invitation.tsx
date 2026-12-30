"use client";

import { useSampleContent } from "@/components/couple-names";
import { RsvpSection } from "@/features/rsvp/rsvp-section";
import { WishSection } from "@/features/wishes/wish-section";
import { demoWishes, withDemo } from "@/lib/demo-wedding";
import { templates } from "@/templates";
import { Invitation } from "@/templates/invitation";

/** Toàn bộ thiệp mẫu, để xem thử trước khi chọn. Ở file riêng để trang chủ và kho mẫu không phải tải phần này. */
export function LiveInvitation({ templateId, music }: { templateId: string; music: string }) {
  const content = withDemo(useSampleContent(), templateId);
  const template = templates.find((t) => t.id === templateId);
  return template ? <Invitation template={template} content={content} music={music} opening wishes={WishSection({ content, theme: template.theme, wishes: demoWishes })} rsvp={RsvpSection({ content, theme: template.theme })} /> : null;
}
