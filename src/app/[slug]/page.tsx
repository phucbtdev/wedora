import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { addressOf, guestPath } from "@/features/guests/guests";
import { findInvitation } from "@/features/publish/repository";
import { ReportForm } from "@/features/reports/report-form";
import { findGuestRsvp } from "@/features/rsvp/repository";
import { RsvpSection } from "@/features/rsvp/rsvp-section";
import { listShownWishes } from "@/features/wishes/repository";
import { WishSection } from "@/features/wishes/wish-section";
import { fullDate } from "@/lib/dates";
import { trackOf } from "@/lib/music";
import { getMusic } from "@/lib/supabase/music";
import { currentUser, isAdmin } from "@/lib/supabase/user";
import { coverNames, sortedEvents } from "@/lib/wedding";
import { findTemplate } from "@/templates";
import { Invitation } from "@/templates/invitation";
import { shareSize } from "@/templates/share-image";
import { getGuest, getInvitation } from "./data";

export const dynamic = "force-dynamic";

/** `k` là mã của link riêng. Mã sai thì thiệp hiện như link chung, để link đã chuyển tiếp vẫn mở được. */
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ k?: string | string[] }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const invitation = await getInvitation((await params).slug);
  const robots = { index: false, follow: false };
  if (!invitation || typeof invitation === "string") return { title: "Thiệp cưới", robots };
  const { content } = invitation;
  const title = `Thiệp cưới ${coverNames(content).join(" & ")}`;
  const guest = await getGuest(invitation.weddingId, (await searchParams).k);
  const venue = sortedEvents(content.events).at(-1)?.venue;
  const description = [guest && `Kính mời ${addressOf(guest)}`, fullDate(content.date), venue].filter(Boolean).join(" · ");
  // Zalo và Messenger nhớ ảnh theo địa chỉ, nên mỗi lần cập nhật thiệp phải ra một địa chỉ mới.
  const image = { url: `/${invitation.slug}/anh-chia-se?v=${invitation.revision}`, ...shareSize, type: "image/jpeg", alt: title };
  return { title: { absolute: title }, description, robots, openGraph: { title, description, type: "website", locale: "vi_VN", /* Messenger mở theo địa chỉ này, thiếu mã là mất tên khách. */ url: guest ? guestPath(invitation.slug, guest.code) : `/${invitation.slug}`, images: [image] }, twitter: { card: "summary_large_image", images: [image] } };
}

/** Chỉ đưa phần khách cần sang trình duyệt. */
async function savedReply(weddingId: string, guestId: string) {
  const r = await findGuestRsvp(weddingId, guestId);
  return r && { attending: r.attending, eventIds: r.eventIds, partySize: r.partySize, note: r.note };
}

export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params;
  const found = await getInvitation(slug);
  // Quản trị cần xem lại nội dung trước khi quyết định mở khoá.
  const user = found === "locked" ? await currentUser() : null;
  const review = user !== null && isAdmin(user);
  const invitation = review ? await findInvitation(slug, true) : found;
  if (!invitation) notFound();
  if (typeof invitation === "string") {
    const locked = invitation === "locked";
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <div>
          <h1 className="text-title font-semibold">{locked ? "Thiệp này không xem được" : "Thiệp đang tạm ẩn"}</h1>
          <p className="mt-3 text-muted-foreground">{locked && "Wedora đã tạm khoá thiệp. "}Bạn hãy liên hệ cô dâu, chú rể để biết thêm thông tin.</p>
        </div>
      </main>
    );
  }
  // Đọc cùng lúc để khách không phải chờ từng lượt hỏi cơ sở dữ liệu.
  const [[guest, reply], board, music] = await Promise.all([
    searchParams.then(async ({ k }) => {
      const found = review ? null : await getGuest(invitation.weddingId, k);
      return [found, found ? await savedReply(invitation.weddingId, found.id) : null] as const;
    }),
    invitation.content.hidden.includes("wishes")
      ? undefined
      : listShownWishes(invitation.weddingId).catch((e: unknown) => {
          // Thiếu lời chúc thì khách vẫn cần xem được ngày giờ và địa chỉ.
          console.error("Không đọc được lời chúc", e);
          return undefined;
        }),
    getMusic(),
  ]);
  const template = findTemplate(invitation.templateId);
  return (
    <main className={`min-h-dvh ${template.theme.page}`}>
      {review && <p role="status" className="bg-background p-4 text-center font-medium text-foreground">Thiệp đang bị khoá, chỉ quản trị xem được.</p>}
      <div className="mx-auto max-w-[480px]"><Invitation template={template} content={invitation.content} credit={invitation.credit} music={trackOf(music, template, invitation.content.music)?.src ?? null} opening={!review} guest={guest ? addressOf(guest) : undefined} nameScope={guest || review ? undefined : invitation.weddingId} report={review ? undefined : <ReportForm slug={invitation.slug} />} wishes={WishSection({ content: invitation.content, theme: template.theme, ...board, target: review ? undefined : { slug: invitation.slug, weddingId: invitation.weddingId, guest: guest ? { code: guest.code, name: addressOf(guest) } : undefined } })} rsvp={RsvpSection({ content: invitation.content, theme: template.theme, target: review ? undefined : { slug: invitation.slug, weddingId: invitation.weddingId }, guest: guest ? { code: guest.code, name: addressOf(guest), maxParty: guest.maxParty, reply } : undefined })} /></div>
    </main>
  );
}
