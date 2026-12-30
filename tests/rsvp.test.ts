import { describe, expect, it } from "vitest";
import { rsvpSchema, type RsvpResponse } from "@/features/rsvp/schema";
import { eventTotals, toCsv } from "@/features/rsvp/summary";
import { rsvpStatus } from "@/lib/rsvp-status";
import { sampleWedding } from "@/lib/sample-wedding";
import { weddingContentSchema } from "@/lib/wedding";

const response = (r: Partial<RsvpResponse>): RsvpResponse => ({
  id: "0b3f5a0e-3f43-4b57-9a53-0f3d1d1c2a11", guestName: "Khách", side: "groom", attending: true, eventIds: ["a"], partySize: 1, note: "", guestId: null, createdAt: "", sentAt: null, updatedAt: "", ...r,
});
const events = [{ id: "a", name: "Lễ vu quy" }, { id: "b", name: "Tiệc cưới" }];

it("tổng số người theo lễ và theo bên, bỏ qua người không đến và lễ đã xoá", () => {
  const totals = eventTotals(events, [
    response({ partySize: 2, eventIds: ["a", "b"] }),
    response({ side: "bride", partySize: 3, eventIds: ["b", "da-xoa"] }),
    response({ attending: false, partySize: 5, eventIds: ["a"] }),
  ]);
  expect(totals.map(({ id, groom, bride, total }) => [id, groom, bride, total])).toEqual([["a", 2, 0, 2], ["b", 2, 3, 5]]);
});

it("file Excel giữ tiếng Việt, thoát dấu nháy và chặn công thức", () => {
  const csv = toCsv(events, [response({ guestName: "=cmd()", note: 'Ăn "chay"' })]);
  expect(csv.startsWith("\uFEFF")).toBe(true);
  expect(csv.split("\r\n")[1]).toBe(`"'=cmd()","Nhà trai","Sẽ đến","1","1","0","Ăn ""chay"""`);
});

describe("thời hạn trả lời", () => {
  const c = sampleWedding;
  it("mặc định nhận đến hết ngày của lễ cuối", () => {
    expect([rsvpStatus(c, "2027-10-17"), rsvpStatus(c, "2027-10-18")]).toEqual(["open", "off"]);
  });
  it("nhận đến hết ngày hạn", () => {
    const limited = { ...c, rsvp: { deadline: "2027-10-01" } };
    expect([rsvpStatus(limited, "2027-10-01"), rsvpStatus(limited, "2027-10-02")]).toEqual(["open", "closed"]);
  });
  it("nội dung lưu trước khi có tính năng này vẫn đọc được", () => {
    const old: Record<string, unknown> = { ...c };
    delete old.rsvp;
    expect(weddingContentSchema.parse(old).rsvp).toEqual({ deadline: "" });
  });
});

it("sẽ đến thì phải chọn lễ, số người trong giới hạn", () => {
  const ok = (r: Partial<RsvpResponse>) => rsvpSchema.safeParse(response(r)).success;
  expect([ok({}), ok({ eventIds: [] }), ok({ attending: false, eventIds: [] }), ok({ partySize: 0 }), ok({ partySize: 21 }), ok({ guestName: "  " })]).toEqual([true, false, true, false, false, false]);
});
