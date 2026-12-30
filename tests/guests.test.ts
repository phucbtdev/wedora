import { describe, expect, it } from "vitest";
import { inviteText, matchGuests, matchesFilter, statusOf } from "@/features/guests/guests";
import { parseGuests } from "@/features/guests/parse-guests";
import { guestSchema, type Guest } from "@/features/guests/schema";
import type { RsvpResponse } from "@/features/rsvp/schema";

const guest = (g: Partial<Guest> = {}): Guest => ({ id: "0b3f5a0e-3f43-4b57-9a53-0f3d1d1c2a11", code: "abcdefghjkmn", name: "Nguyễn Văn Hùng", salutation: "Bác Hùng và gia đình", side: "groom", maxParty: 4, note: "", sentAt: "", createdAt: "", ...g });
const response = (r: Partial<RsvpResponse> = {}): RsvpResponse => ({ id: "r", guestId: null, guestName: "hung nguyen", side: "bride", attending: true, eventIds: ["a"], partySize: 2, note: "", sentAt: null, createdAt: "", updatedAt: "", ...r });

describe("đọc danh sách dán vào", () => {
  it("chỉ có tên thì dùng bên đang chọn, bỏ dòng trống", () => {
    const { guests, errors } = parseGuests("Cô  Hạnh\r\n\r\n  Chú Đức  \n", "bride", []);
    expect(errors).toEqual([]);
    expect(guests).toEqual([
      { name: "Cô Hạnh", salutation: "", side: "bride", maxParty: 2, note: "" },
      { name: "Chú Đức", salutation: "", side: "bride", maxParty: 2, note: "" },
    ]);
  });
  it("đọc đủ cột từ Excel và bỏ dòng tiêu đề", () => {
    const { guests } = parseGuests("Họ và tên\tCách gọi\tNhà\tSố người\tGhi chú\nTrần Thị Hạnh\tCô Hạnh\tNHÀ GÁI\t3\tăn chay", "groom", []);
    expect(guests).toEqual([{ name: "Trần Thị Hạnh", salutation: "Cô Hạnh", side: "bride", maxParty: 3, note: "ăn chay" }]);
  });
  it("báo đúng dòng lỗi, không để số điện thoại lên thiệp", () => {
    const { guests, errors } = parseGuests("An\t0912 345 678\nBình\t\tnhà bên\nCúc\t\t\t0\n\tChị Dung\nEm", "groom", []);
    expect(guests.map((g) => g.name)).toEqual(["Em"]);
    expect(errors.map((e) => e.line)).toEqual([1, 2, 3, 4]);
    expect(errors[0]!.message).toContain("số điện thoại");
  });
  it("bỏ dòng trùng với khách đã có và dòng lặp lại, nhưng giữ người trùng tên khác cách gọi", () => {
    const { guests, repeated } = parseGuests("nguyễn văn hùng\tBác Hùng và gia đình\nNguyễn Văn Hùng\tAnh Hùng\nLan\nLan", "groom", [guest()]);
    expect([guests.length, repeated]).toEqual([2, 2]);
  });
});

it("trạng thái theo câu trả lời trước, rồi mới đến đã gửi hay chưa", () => {
  expect([statusOf(guest(), undefined), statusOf(guest({ sentAt: "x" }), undefined), statusOf(guest(), response()), statusOf(guest(), response({ attending: false }))]).toEqual(["unsent", "waiting", "coming", "declined"]);
});

it("câu trả lời đã ghép lấy tên và bên theo danh sách; khách đã xoá thì trở lại chưa đối chiếu", () => {
  const [matched, orphan] = matchGuests([response({ guestId: guest().id }), response({ guestId: "da-xoa" })], [guest()]);
  expect([matched!.guestName, matched!.side]).toEqual(["Nguyễn Văn Hùng", "groom"]);
  expect([orphan!.guestName, orphan!.guestId]).toEqual(["hung nguyen", null]);
});

it("tìm khách không cần gõ dấu, theo tên, cách gọi hoặc ghi chú", () => {
  const find = (q: string) => matchesFilter(guest({ note: "bạn đại học" }), "unsent", { q, status: "all", side: "groom" });
  expect([find("van hung"), find("Bác hùng"), find("dai hoc"), find("lan")]).toEqual([true, true, true, false]);
});

it("lời mời gọi đúng cách, có hạn trả lời và link riêng", () => {
  const info = { slug: "tien-phuc", visible: true, couple: "Phúc và Tiên", date: "2027-10-17", deadline: "2027-10-05" };
  const text = inviteText(info, guest(), "https://x.vn");
  expect(text).toContain("Trân trọng kính mời Bác Hùng và gia đình đến dự lễ cưới của Phúc và Tiên");
  expect(text).toContain("trả lời trước hết");
  expect(text.endsWith("https://x.vn/tien-phuc?k=abcdefghjkmn")).toBe(true);
  expect(inviteText({ ...info, deadline: "" }, guest({ salutation: "" }), "")).toContain("kính mời Nguyễn Văn Hùng đến");
  expect(inviteText({ ...info, deadline: "" }, guest(), "")).not.toContain("trả lời");
});

it("tên một dòng, số người trong giới hạn", () => {
  const ok = (g: Partial<Guest>) => guestSchema.safeParse(guest(g)).success;
  expect([ok({}), ok({ name: " " }), ok({ name: "a\nb" }), ok({ maxParty: 0 }), ok({ maxParty: 21 })]).toEqual([true, false, false, false, false]);
});
