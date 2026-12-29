"use client";

import { useSampleContent } from "@/components/couple-names";
import { RsvpSection } from "@/features/rsvp/rsvp-section";
import { demoStory, withDemoSchedule } from "@/lib/demo-wedding";
import { templates } from "@/templates";
import { Invitation } from "@/templates/invitation";

/** Toàn bộ thiệp mẫu, để xem thử trước khi chọn. Ở file riêng để trang chủ và kho mẫu không phải tải phần này. */
export function LiveInvitation({ templateId }: { templateId: string }) {
  const sample = useSampleContent();
  const content = { ...sample, events: withDemoSchedule(sample.events), story: demoStory };
  const template = templates.find((t) => t.id === templateId);
  return template ? <Invitation template={template} content={content} opening={{}} rsvp={RsvpSection({ content, theme: template.theme })} /> : null;
}
