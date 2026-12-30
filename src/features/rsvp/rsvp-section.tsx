import { fullDate, todayInVietnam } from "@/lib/dates";
import { rsvpStatus } from "@/lib/rsvp-status";
import { sortedEvents, type WeddingContent } from "@/lib/wedding-view";
import type { TemplateTheme } from "@/templates/shared/theme";
import { RsvpForm, type RsvpGuest, type RsvpTarget } from "./rsvp-form";

type Props = { content: WeddingContent; theme: TemplateTheme; /** Bỏ trống khi xem thử */ target?: RsvpTarget; /** Khách của link riêng */ guest?: RsvpGuest };

/** Trả về null khi thiệp không nhận câu trả lời, để mẫu bỏ hẳn phần này. Gọi như hàm thường, không dùng dạng thẻ. */
export function RsvpSection({ content, theme, target, guest }: Props) {
  const status = rsvpStatus(content, todayInVietnam());
  if (status === "off") return null;
  if (status === "closed") return <p>Đã hết hạn trả lời. Nếu có thay đổi, bạn hãy liên hệ trực tiếp cô dâu, chú rể.</p>;
  return (
    <>
      <p className="mb-6">{content.rsvp.deadline ? `Bạn hãy trả lời trước hết ${fullDate(content.rsvp.deadline)}.` : "Câu trả lời của bạn giúp hai gia đình chuẩn bị chu đáo."}</p>
      <RsvpForm
        events={sortedEvents(content.events).map((e) => ({ id: e.id, name: e.name || "Lễ cưới", when: [e.time, fullDate(e.date)].filter(Boolean).join(", ") }))}
        buttonClass={theme.submit ?? theme.page}
        target={target}
        guest={guest}
      />
    </>
  );
}
