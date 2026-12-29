import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RsvpSection } from "@/features/rsvp/rsvp-section";
import { fullDate } from "@/lib/dates";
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
  if (!invitation || invitation === "hidden") return { title: "Thiệp cưới", robots };
  const { content } = invitation;
  const title = `Thiệp cưới ${coverNames(content).join(" & ")}`;
  const venue = sortedEvents(content.events).at(-1)?.venue;
  const description = [fullDate(content.date), venue].filter(Boolean).join(" · ");
  // Zalo và Messenger nhớ ảnh theo địa chỉ, nên mỗi lần cập nhật thiệp phải ra một địa chỉ mới.
  const image = { url: `/${invitation.slug}/anh-chia-se?v=${invitation.revision}`, ...shareSize, type: "image/jpeg", alt: title };
  return { title: { absolute: title }, description, robots, openGraph: { title, description, type: "website", locale: "vi_VN", url: `/${invitation.slug}`, images: [image] }, twitter: { card: "summary_large_image", images: [image] } };
}

export default async function Page({ params }: Props) {
  const invitation = await getInvitation((await params).slug);
  if (!invitation) notFound();
  if (invitation === "hidden") {
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <div>
          <h1 className="text-title font-semibold">Thiệp đang tạm ẩn</h1>
          <p className="mt-3 text-muted-foreground">Bạn hãy liên hệ cô dâu, chú rể để biết thêm thông tin.</p>
        </div>
      </main>
    );
  }
  const template = findTemplate(invitation.templateId);
  return (
    <main className={`min-h-dvh ${template.theme.page}`}>
      <div className="mx-auto max-w-[480px]"><Invitation template={template} content={invitation.content} opening={{ rememberAs: invitation.slug }} rsvp={RsvpSection({ content: invitation.content, theme: template.theme, target: { slug: invitation.slug, weddingId: invitation.weddingId } })} /></div>
    </main>
  );
}
