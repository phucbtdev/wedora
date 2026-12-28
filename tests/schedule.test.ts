import { expect, test } from "vitest";
import { findIssues } from "@/features/editor/issues";
import { suggestSchedule } from "@/features/editor/suggest-schedule";
import { sampleWedding } from "@/lib/sample-wedding";
import { weddingContentSchema } from "@/lib/wedding";
import { sortedSchedule } from "@/lib/wedding-view";

test("nội dung lưu trước khi có lịch trình vẫn đọc được", () => {
  const old = { ...sampleWedding, events: sampleWedding.events.map((e) => ({ ...e, schedule: undefined })) };
  expect(weddingContentSchema.parse(old)).toEqual(sampleWedding);
});

test("mốc giờ xếp theo giờ, mốc chưa có giờ nằm cuối, và đứng yên khi đang chọn giờ", () => {
  const items = [{ id: "a", time: "", title: "" }, { id: "b", time: "18:30", title: "" }, { id: "c", time: "09:00", title: "" }];
  expect(sortedSchedule(items).map((s) => s.id)).toEqual(["c", "b", "a"]);
  expect(sortedSchedule(items, ["b", "a", "c"]).map((s) => s.id)).toEqual(["b", "a", "c"]);
});

test("gợi ý tính từ giờ của lễ, không nhảy sang hôm sau, chưa có giờ thì để trống", () => {
  expect(suggestSchedule("17:45").map((s) => s.time)).toEqual(["17:45", "18:15", "18:45"]);
  expect(suggestSchedule("23:20").map((s) => s.time)).toEqual(["23:20", "23:50", "23:59"]);
  expect(suggestSchedule("").map((s) => s.time)).toEqual(["", "", ""]);
});

test("nhắc khi có mốc giờ chưa ghi việc, trừ khi phần này đang ẩn", () => {
  const content = { ...sampleWedding, events: sampleWedding.events.map((e) => ({ ...e, schedule: [{ id: "m", time: "09:00", title: " " }] })) };
  const about = (c: typeof content) => findIssues(c, "2027-01-01").filter((i) => i.section === "schedule").length;
  expect(about(content)).toBe(3);
  expect(about({ ...content, hidden: ["schedule"] })).toBe(0);
});
