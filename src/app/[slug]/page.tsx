import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findInvitation } from "@/features/publish/repository";
import { ReportForm } from "@/features/reports/report-form";
import { RsvpSection } from "@/features/rsvp/rsvp-section";
import { fullDate } from "@/lib/dates";
import { trackOf } from "@/lib/music";
import { getMusic } from "@/lib/supabase/music";
import { currentUser, isAdmin } from "@/lib/supabase/user";
import { coverNames, sortedEvents } from "@/lib/wedding";
import { findTemplate } from "@/templates";
import { Invitation } from "@/templates/invitation";
import { shareSize } from "@/templates/share-image";
import { getInvitation } from "./data";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const invitation = await getInvitation((await params).slug);
  const robots = { index: false, follow: false };
  if (!invitation || typeof invitation === "string") return { title: "Thiệp cưới", robots };
  const { content } = invitation;
  const title = `Thiệp cưới ${coverNames(content).join(" & ")}`;
  const venue = sortedEvents(content.events).at(-1)?.venue;
  const description = [fullDate(content.date), venue].filter(Boolean).join(" · ");
  // Zalo và Messenger nhớ ảnh theo địa chỉ, nên mỗi lần cập nhật thiệp phải ra một địa chỉ mới.
  const image = { url: `/${invitation.slug}/anh-chia-se?v=${invitation.revision}`, ...shareSize, type: "image/jpeg", alt: title };
  return { title: { absolute: title }, description, robots, openGraph: { title, description, type: "website", locale: "vi_VN", url: `/${invitation.slug}`, images: [image] }, twitter: { card: "summary_large_image", images: [image] } };
}

export default async function Page({ params }: Props) {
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
  const template = findTemplate(invitation.templateId);
  return (
    <main className={`min-h-dvh ${template.theme.page}`}>
      {review && <p role="status" className="bg-background p-4 text-center font-medium text-foreground">Thiệp đang bị khoá, chỉ quản trị xem được.</p>}
      <div className="mx-auto max-w-[480px]"><Invitation template={template} content={invitation.content} music={trackOf(await getMusic(), template, invitation.content.music)?.src ?? null} opening={!review} report={review ? undefined : <ReportForm slug={invitation.slug} />} rsvp={RsvpSection({ content: invitation.content, theme: template.theme, target: review ? undefined : { slug: invitation.slug, weddingId: invitation.weddingId } })} /></div>
    </main>
  );
}
