import { describe, expect, it } from "vitest";
import { applyStart, draftSchema, newDraft } from "@/features/editor/draft";
import { findIssues } from "@/features/editor/issues";
import { todayInVietnam } from "@/lib/dates";
import { calendarFile, directionsUrl } from "@/lib/event-links";
import { sampleWedding } from "@/lib/sample-wedding";
import { sortedEvents, type WeddingContent } from "@/lib/wedding";

const real = (): WeddingContent => ({
  ...structuredClone(sampleWedding),
  groom: { displayName: "Khương", fullName: "Lê Khương", rank: "", father: "", mother: "", hometown: "" },
  bride: { displayName: "Vy", fullName: "Đỗ Vy", rank: "", father: "Ông Đỗ Tâm", mother: "", hometown: "Huế" },
  date: "2028-03-04",
  events: [{ id: "x", name: "Tiệc cưới", host: "both", date: "2028-03-04", time: "18:00", venue: "Nhà hàng", address: "Huế", schedule: [] }],
});

describe("bắt đầu từ trang chủ", () => {
  it("đổi mẫu giữ nguyên nội dung", () => {
    const draft = { ...newDraft(), content: real() };
    const next = applyStart(draft, { groom: "Quốc Huy", bride: "Tên khác", templateId: "vuon-som" });
    expect(next).toEqual({ ...draft, templateId: "vuon-som", changed: true });
  });
  it("tên nhập thử thay tên mẫu", () => {
    const { content } = applyStart(newDraft(), { groom: " Khương ", bride: "" });
    expect([content.groom.displayName, content.groom.fullName, content.bride.displayName]).toEqual(["Khương", "Khương", "Minh Anh"]);
  });
});

describe("kiểm tra trước khi gửi", () => {
  it("thiệp mẫu bị nhắc đủ các phần", () => {
    expect(new Set(findIssues(sampleWedding, "2027-01-01").map((i) => i.section))).toEqual(new Set(["couple", "events", "families"]));
  });
  it("thiệp điền đủ thì không nhắc, ngày qua thì nhắc", () => {
    expect(findIssues(real(), "2028-03-04")).toEqual([]);
    expect(findIssues(real(), "2028-03-05").map((i) => i.section)).toEqual(["couple", "events"]);
  });
  it("ngày hôm nay theo giờ Việt Nam", () => {
    expect(todayInVietnam(new Date("2027-01-01T18:00:00Z"))).toBe("2027-01-02");
  });
});

it("ô đang gõ dở vẫn lưu được", () => {
  const content = { ...real(), date: "" };
  content.events[0] = { ...content.events[0]!, date: "", time: "" };
  expect(draftSchema.safeParse({ templateId: "song-hy", content }).success).toBe(true);
});

it("lịch xếp theo thời gian, lễ chưa có ngày ở cuối", () => {
  const [a, b, c] = sampleWedding.events;
  expect(sortedEvents([{ ...c!, date: "" }, b!, a!]).map((e) => e.id)).toEqual(["vu-quy", "thanh-hon", "tiec"]);
});

it("file lịch dùng giờ Việt Nam và thoát ký tự đặc biệt", () => {
  const file = calendarFile(sampleWedding.events[2]!, "Huy & Anh")!;
  expect(file).toContain("DTSTART:20271017T110000Z");
  expect(file).toContain("Bên Sông\\, Quận Hải Châu\\, Đà Nẵng");
  expect(directionsUrl({ ...sampleWedding.events[2]!, address: " " })).toBeNull();
});
