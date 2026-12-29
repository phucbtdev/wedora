import { isDemoPhoto, isDemoSchedule, isDemoStory } from "@/lib/demo-wedding";
import { isSampleName, sampleWedding } from "@/lib/sample-wedding";
import { lastEventDate } from "@/lib/rsvp-status";
import { eventHosts, type SectionKey, type WeddingContent } from "@/lib/wedding-view";

export type EditorSection = SectionKey | "mood" | "cover" | "couple" | "events" | "invitation";
/** `required`: phải sửa mới xuất bản được. Còn lại chỉ là lời nhắc. */
export type Issue = { section: EditorSection; text: string; required: boolean };

/** Những chỗ cần xem lại trước khi gửi: nội dung mẫu còn sót, thông tin thiếu, ngày đã qua. */
export function findIssues(content: WeddingContent, today: string): Issue[] {
  const issues: Issue[] = [];
  const add = (section: EditorSection, text: string, required = false) => issues.push({ section, text, required });
  const sample = sampleWedding;

  for (const [side, label] of [["groom", "chú rể"], ["bride", "cô dâu"]] as const) {
    const { displayName, fullName } = content[side];
    if (!displayName.trim()) add("couple", `Chưa có tên ${label}.`, true);
    // Người thật trùng tên mẫu, đã tự điền họ tên của mình, thì không nhắc nữa.
    else if (isSampleName(side, fullName) || (isSampleName(side, displayName) && !fullName.trim().endsWith(` ${displayName}`))) add("couple", `Tên ${label} vẫn là tên mẫu.`);
  }
  if (!content.date) add("couple", "Chưa có ngày cưới.", true);
  else if (content.date < today) add("couple", "Ngày cưới đã qua.");
  else if (content.date === sample.date) add("couple", "Ngày cưới vẫn là ngày mẫu.");

  if (content.events.length === 0) add("events", "Cần ít nhất một lễ.", true);
  for (const e of content.events) {
    const name = e.name.trim() || "Một lễ chưa có tên";
    const original = sample.events.find((x) => x.id === e.id);
    const missing = [!e.name.trim() && "tên", !e.date && "ngày", !e.time && "giờ", !e.address.trim() && "địa chỉ"].filter(Boolean);
    if (missing.length) add("events", `${name}: thiếu ${missing.join(", ")}.`);
    if (e.date && e.date < today) add("events", `${name}: ngày đã qua.`);
    else if (original && e.date === original.date && content.date !== sample.date) add("events", `${name}: ngày vẫn là ngày mẫu.`);
    if (original && (e.address === original.address || (original.venue === e.venue && e.host === "both"))) add("events", `${name}: địa điểm vẫn là nội dung mẫu.`);
  }

  if (!content.hidden.includes("schedule")) {
    for (const e of content.events) {
      if (e.schedule.some((s) => !s.title.trim())) add("schedule", `${e.name.trim() || "Một lễ chưa có tên"}: có mốc giờ chưa ghi việc gì, khách sẽ không thấy.`);
      if (isDemoSchedule(e)) add("schedule", `${e.name.trim() || "Một lễ chưa có tên"}: lịch trình vẫn là lịch mẫu.`);
    }
  }
  if (!content.hidden.includes("story") && content.story.some(isDemoStory)) add("story", "Chuyện tình yêu vẫn còn mốc mẫu, không phải chuyện của hai bạn.");
  if (!content.hidden.includes("photos") && content.photos.some(isDemoPhoto)) add("photos", "Album vẫn còn ảnh mẫu.");
  if (!content.hidden.includes("families")) {
    for (const side of ["groom", "bride"] as const) {
      if ((["father", "mother", "hometown"] as const).some((f) => content[side][f] === sample[side][f])) add("families", `${eventHosts[side]}: vẫn còn thông tin mẫu.`);
    }
  }
  const { deadline } = content.rsvp;
  if (deadline && !content.hidden.includes("rsvp")) {
    if (deadline < today) add("rsvp", "Hạn trả lời đã qua, khách không gửi được nữa.");
    else if (deadline > lastEventDate(content)) add("rsvp", "Hạn trả lời đang sau ngày cưới.");
  }
  if (!content.hidden.includes("gifts")) {
    for (const g of content.gifts) {
      if (!g.qr && (!g.owner.trim() || !g.bank.trim() || !g.account.trim())) add("gifts", "Có tài khoản chưa có ảnh QR và chưa điền đủ tên, ngân hàng, số tài khoản.");
    }
  }
  return issues;
}
