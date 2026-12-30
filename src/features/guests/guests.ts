import type { RsvpResponse } from "@/features/rsvp/schema";
import { fullDate } from "@/lib/dates";
import { fold } from "@/lib/fold";
import type { Guest, GuestInput } from "./schema";

/** Số khách có link riêng của một thiệp, theo mục 7 của mô tả sản phẩm. Mức của quản trị cũng là mức dự kiến cho gói Trọn vẹn. */
export const GUEST_LIMIT = { free: 50, unlimited: 1000 };

/** Tên hiện trên thiệp và trong lời mời. */
export const addressOf = (g: Pick<GuestInput, "name" | "salutation">) => g.salutation || g.name;

export type GuestStatus = "unsent" | "waiting" | "coming" | "declined";

export function statusOf(guest: Guest, response: RsvpResponse | undefined): GuestStatus {
  if (response) return response.attending ? "coming" : "declined";
  return guest.sentAt ? "waiting" : "unsent";
}

/** Khách có thể gõ tên khác, nên câu trả lời đã ghép lấy tên và bên theo danh sách. Khách đã xoá thì câu trả lời trở lại chưa đối chiếu. */
export function matchGuests(responses: RsvpResponse[], guests: Guest[]): RsvpResponse[] {
  const byId = new Map(guests.map((g) => [g.id, g]));
  return responses.map((r) => {
    const guest = r.guestId ? byId.get(r.guestId) : undefined;
    return guest ? { ...r, guestName: guest.name, side: guest.side } : { ...r, guestId: null };
  });
}

export type GuestFilter = { q: string; status: GuestStatus | "all"; side: "all" | "groom" | "bride" };

export const matchesFilter = (guest: Guest, status: GuestStatus, f: GuestFilter) =>
  (f.status === "all" || f.status === status) && (f.side === "all" || f.side === guest.side) && [guest.name, guest.salutation, guest.note].some((s) => fold(s).includes(fold(f.q)));

/** Thông tin của thiệp để soạn lời mời. */
export type InviteInfo = { slug: string; /** Khách đang mở được thiệp */ visible: boolean; couple: string; date: string; /** Trống khi thiệp không nhận câu trả lời hoặc không đặt hạn */ deadline: string };

export const guestPath = (slug: string, code: string) => `/${slug}?k=${code}`;

export function inviteText(info: InviteInfo, guest: Guest, origin: string) {
  return [
    `Trân trọng kính mời ${addressOf(guest)} đến dự lễ cưới của ${info.couple}${info.date ? ` vào ${fullDate(info.date).toLowerCase()}` : ""}.`,
    ...(info.deadline ? [`Rất mong nhận được câu trả lời trước hết ${fullDate(info.deadline).toLowerCase()}.`] : []),
    `Mở thiệp tại đây: ${origin}${guestPath(info.slug, guest.code)}`,
  ].join("\n");
}
