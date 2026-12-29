import { expect, test } from "vitest";
import { applyText, textSpec } from "@/features/editor/text-target";
import { sampleWedding } from "@/lib/sample-wedding";
import { weddingContentSchema } from "@/lib/wedding";
import type { TextTarget } from "@/templates/shared/edit-text";

const sample = structuredClone(sampleWedding);
const content = {
  ...sample,
  events: sample.events.map((e) => (e.id === "tiec" ? { ...e, schedule: [{ id: "m", time: "18:00", title: "" }] } : e)),
  story: [{ id: "s", when: "", title: "", text: "" }],
  gifts: [{ id: "g", owner: "", bank: "", account: "", qr: null }],
};
const person = ["displayName", "fullName", "father", "mother", "hometown", "rank"] as const;
const targets: TextTarget[] = [
  { item: "invitation" },
  ...(["groom", "bride"] as const).flatMap((item) => person.map((field) => ({ item, field }))),
  ...(["name", "venue", "address"] as const).map((field) => ({ item: "events" as const, id: "tiec", field })),
  { item: "schedule", eventId: "tiec", id: "m", field: "title" },
  ...(["when", "title", "text"] as const).map((field) => ({ item: "story" as const, id: "s", field })),
  ...(["owner", "bank", "account"] as const).map((field) => ({ item: "gifts" as const, id: "g", field })),
];

test("mỗi chỗ sửa chỉ đổi đúng một trường, và chữ dài nhất vẫn lưu được", () => {
  for (const target of targets) {
    const longest = "ỷ".repeat(textSpec(target).maxLength);
    const next = applyText(content, target, longest);
    expect(weddingContentSchema.safeParse(next).success, JSON.stringify(target)).toBe(true);
    expect(JSON.stringify(next).split(longest)).toHaveLength(2);
    const before = target.item === "invitation" ? content.invitation : target.item === "schedule" ? "" : "id" in target ? (content[target.item].find((x) => x.id === target.id) as Record<string, unknown>)[target.field] as string : content[target.item][target.field];
    expect(applyText(next, target, before)).toEqual(content);
  }
});
