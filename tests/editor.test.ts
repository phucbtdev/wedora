import { describe, expect, it } from "vitest";
import { applyStart, draftSchema, isDisposable, newDraft, parseDraft, withTemplate } from "@/features/editor/draft";
import { findIssues } from "@/features/editor/issues";
import { todayInVietnam } from "@/lib/dates";
import { calendarFile, directionsUrl } from "@/lib/event-links";
import { existsSync } from "node:fs";
import { demoPhotos, withDemo } from "@/lib/demo-wedding";
import { sampleWedding } from "@/lib/sample-wedding";
import { templates } from "@/templates";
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
    const next = applyStart(draft, { groom: "Trọng Phúc", bride: "Tên khác", templateId: "vuon-som" });
    expect(next).toEqual({ ...draft, templateId: "vuon-som", changed: true });
  });
  it("tên nhập thử thay tên mẫu", () => {
    const { content } = applyStart(newDraft(), { groom: " Khương ", bride: "" });
    expect([content.groom.displayName, content.groom.fullName, content.bride.displayName]).toEqual(["Khương", "Khương", "Ngọc Tiền"]);
  });
});

describe("nội dung mẫu trong bản nháp", () => {
  const raw = () => ({ templateId: "song-hy", content: structuredClone(sampleWedding), changed: true });
  const old = () => parseDraft(raw())!;
  it("bản nháp mới có lịch trình, chuyện và ba ảnh mẫu, không có số tài khoản", () => {
    const { content } = newDraft();
    expect([content.story.length > 0, content.events.every((e) => e.schedule.length > 0), content.photos.length, content.gifts]).toEqual([true, true, 3, []]);
    expect(draftSchema.parse(newDraft())).toEqual(newDraft());
  });
  it("bản nháp cũ chưa điền gì thì được thêm, đã điền thì không", () => {
    expect(applyStart(old(), { templateId: "vuon-som" }).content).toEqual(withDemo(sampleWedding, "vuon-som"));
    const typed = { ...old(), content: { ...old().content, invitation: "Lời của tôi" } };
    expect(applyStart(typed, { templateId: "vuon-som" }).content).toEqual({ ...typed.content, photos: demoPhotos("vuon-som") });
    const cleared = { ...newDraft(), content: { ...withDemo(sampleWedding, "song-hy"), story: [] } };
    expect(applyStart(cleared, { templateId: "vuon-som" }).content.story).toEqual([]);
    const published = { ...old(), content: structuredClone(sampleWedding), published: { weddingId: crypto.randomUUID(), revision: 1 } };
    expect(applyStart(published, { templateId: "vuon-som" }).content).toEqual(published.content);
  });
  it("ảnh mẫu: mẫu nào cũng đủ ba, đổi theo mẫu, ảnh của người dùng giữ nguyên", () => {
    for (const t of templates) for (const p of demoPhotos(t.id)) expect(existsSync(`public${p.src}`), p.src).toBe(true);
    const mine = { id: "x", src: "data:image/jpeg;base64,x", width: 1, height: 1 };
    const [first] = demoPhotos("song-hy");
    const uploaded = { ...first!, src: "https://anh.vn/1.jpg", key: crypto.randomUUID() };
    const d = { ...newDraft(), content: { ...real(), photos: [uploaded, mine] } };
    expect(withTemplate(d, "ruou-vang").content).toEqual({ ...d.content, photos: [demoPhotos("ruou-vang")[0], mine] });
  });
  it("bản nháp cũ còn nội dung mẫu được thêm ảnh đúng một lần, bản khác thì không", () => {
    const photos = (d: unknown) => parseDraft(d)!.content.photos.length;
    expect(photos(raw())).toBe(3);
    expect(photos({ ...raw(), content: { ...real(), story: withDemo(sampleWedding, "song-hy").story } })).toBe(3);
    expect(photos({ ...raw(), photosOffered: true })).toBe(0);
    expect(photos({ ...raw(), content: real() })).toBe(0);
    expect(photos({ ...raw(), published: { weddingId: crypto.randomUUID(), revision: 1 } })).toBe(0);
  });
  it("bản nháp dùng mẫu đã gỡ thì sang mẫu mặc định, giữ nguyên nội dung và ảnh của người dùng", () => {
    const mine = { id: "x", src: "data:image/jpeg;base64,x", width: 1, height: 1 };
    const demo = demoPhotos("miami")[0]!;
    const draft = parseDraft({ templateId: "miami", content: { ...real(), photos: [demo, mine] }, photosOffered: true })!;
    expect([draft.templateId, draft.changed]).toEqual(["song-hy", true]);
    expect(draft.content).toEqual({ ...real(), photos: [demoPhotos("song-hy")[0], mine] });
  });
  it("chỉ bản còn nguyên mẫu mới được bỏ mà không cất lại", () => {
    expect(isDisposable(old())).toBe(true);
    expect(isDisposable(applyStart(newDraft(), { groom: "Khương" }))).toBe(false);
    expect(isDisposable({ ...old(), content: real() })).toBe(false);
  });
  it("nhắc phần còn mẫu, ẩn đi hoặc sửa rồi thì thôi", () => {
    const sections = (c: WeddingContent) => findIssues(c, "2027-01-01").map((i) => i.section).filter((s) => s === "story" || s === "schedule");
    const demo = withDemo(sampleWedding, "song-hy");
    expect(sections(demo)).toEqual(["schedule", "schedule", "schedule", "story"]);
    expect(sections({ ...demo, hidden: ["story", "schedule"] })).toEqual([]);
    expect(sections({ ...demo, events: [], story: demo.story.map((s) => ({ ...s, text: "Chuyện thật" })) })).toEqual([]);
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

it("tên mẫu của bản trước vẫn bị nhắc, người thật trùng tên mẫu thì không", () => {
  const named = (displayName: string, fullName: string) =>
    findIssues({ ...sampleWedding, groom: { ...sampleWedding.groom, displayName, fullName } }, "2027-01-01").some((i) => i.text.includes("Tên chú rể"));
  expect(named("Quốc Huy", "Trần Quốc Huy")).toBe(true);
  expect(named("Trọng Phúc", "Lê Hữu Phước")).toBe(true);
  expect(named("Trọng Phúc", "Lý Trọng Phúc")).toBe(false);
  const old = { ...newDraft(), content: { ...sampleWedding, groom: { ...sampleWedding.groom, displayName: "Quốc Huy", fullName: "Trần Quốc Huy" } } };
  expect(applyStart(old, { groom: "Khương" }).content.groom).toMatchObject({ displayName: "Khương", fullName: "Khương" });
});

it("mừng cưới: có ảnh QR thì không nhắc điền số tài khoản", () => {
  const gift = { id: "g", owner: "", bank: "", account: "", qr: null };
  const reminded = (qr: { id: string; src: string; width: number; height: number } | null) =>
    findIssues({ ...sampleWedding, gifts: [{ ...gift, qr }] }, "2027-01-01").some((i) => i.section === "gifts");
  expect(reminded(null)).toBe(true);
  expect(reminded({ id: "q", src: "data:image/jpeg;base64,AA==", width: 1, height: 1 })).toBe(false);
});
