import type { WeddingContent } from "@/lib/wedding-view";
import type { TextTarget } from "@/templates/shared/edit-text";

export type TextSpec = { label: string; placeholder: string; maxLength: number; multiline?: boolean };

const personLabels = { displayName: "Tên", fullName: "Họ tên đầy đủ", father: "Cha", mother: "Mẹ", hometown: "Quê quán", rank: "Vai vế" } as const;
const eventSpecs = {
  name: { label: "Tên lễ", placeholder: "Tên lễ", maxLength: 60 },
  venue: { label: "Địa điểm", placeholder: "Thêm địa điểm", maxLength: 120 },
  address: { label: "Địa chỉ", placeholder: "Thêm địa chỉ", maxLength: 200 },
};
const storySpecs = {
  when: { label: "Thời gian", placeholder: "Thêm thời gian", maxLength: 120 },
  title: { label: "Tiêu đề", placeholder: "Thêm tiêu đề", maxLength: 120 },
  text: { label: "Nội dung", placeholder: "Thêm nội dung", maxLength: 1000, multiline: true },
};
const giftSpecs = {
  owner: { label: "Chủ tài khoản", placeholder: "Chủ tài khoản", maxLength: 120 },
  bank: { label: "Ngân hàng", placeholder: "Ngân hàng", maxLength: 120 },
  account: { label: "Số tài khoản", placeholder: "Số tài khoản", maxLength: 30 },
};

/** Giới hạn độ dài phải khớp với ô nhập tương ứng trong form. */
export function textSpec(target: TextTarget): TextSpec {
  switch (target.item) {
    case "invitation":
      return { label: "Lời mời", placeholder: "Thêm lời mời", maxLength: 1000, multiline: true };
    case "events":
      return eventSpecs[target.field];
    case "schedule":
      return { label: "Việc diễn ra", placeholder: "Thêm nội dung", maxLength: 120 };
    case "story":
      return storySpecs[target.field];
    case "gifts":
      return giftSpecs[target.field];
    default: {
      const who = target.item === "groom" ? "chú rể" : "cô dâu";
      const { field } = target;
      const label = `${personLabels[field]} ${who}`;
      if (field === "displayName") return { label, placeholder: target.item === "groom" ? "Chú rể" : "Cô dâu", maxLength: 30 };
      return { label, placeholder: `Thêm ${personLabels[field].toLowerCase()}`, maxLength: field === "fullName" ? 60 : 120 };
    }
  }
}

const patch = <T extends { id: string }>(items: T[], id: string, field: string, value: string) => items.map((x) => (x.id === id ? { ...x, [field]: value } : x));

export function applyText(c: WeddingContent, target: TextTarget, value: string): WeddingContent {
  switch (target.item) {
    case "invitation":
      return { ...c, invitation: value };
    case "events":
      return { ...c, events: patch(c.events, target.id, target.field, value) };
    case "schedule":
      return { ...c, events: c.events.map((e) => (e.id === target.eventId ? { ...e, schedule: patch(e.schedule, target.id, target.field, value) } : e)) };
    case "story":
      return { ...c, story: patch(c.story, target.id, target.field, value) };
    case "gifts":
      return { ...c, gifts: patch(c.gifts, target.id, target.field, value) };
    default:
      return { ...c, [target.item]: { ...c[target.item], [target.field]: value } };
  }
}
