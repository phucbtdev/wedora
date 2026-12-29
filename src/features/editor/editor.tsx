"use client";

import { BookHeart, CalendarHeart, Clock, Eye, Gift, Heart, HouseHeart, Image as ImageIcon, Images, MailOpen, Music, Pencil, Trash2, UserCheck } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { LogoLoader } from "@/components/logo-loader";
import { HelpButton } from "@/components/help-button";
import { CoupleTabBar } from "@/components/tab-bar";
import { Button } from "@/components/ui/button";
import { segment, segmentedTrack } from "@/components/ui/segmented";
import { UndoToast } from "@/components/undo-toast";
import { MyShareLink } from "@/features/publish/share-link";
import { shortDate, todayInVietnam } from "@/lib/dates";
import { isDemoPhoto } from "@/lib/demo-wedding";
import { musicTracks } from "@/lib/wedding-view";
import { AccountMenu } from "@/features/publish/account-menu";
import { RsvpSection } from "@/features/rsvp/rsvp-section";
import { findTemplate } from "@/templates";
import { Invitation } from "@/templates/invitation";
import { CoupleForm, EventsForm, FamiliesForm, GiftsForm, InvitationForm, RsvpSettingsForm } from "./content-forms";
import { CoverPhotoButton, CoverPhotoForm } from "./cover-photo-form";
import { newDraft } from "./draft";
import { flush, updateDraft, useDraft, type SaveStatus } from "./draft-store";
import { useAlbumEdit } from "./album-on-invitation";
import { createEdit } from "./editable-text";
import { useEventOrder } from "./use-event-order";
import { findIssues, type EditorSection } from "./issues";
import { MoodForm } from "./mood-form";
import { PhotosForm } from "./photos-form";
import { PublishDialog } from "./publish-dialog";
import { Section, SectionGroup } from "./section";
import { ScheduleForm } from "./schedule-form";
import { StoryForm } from "./story-form";
import { TemplatePicker } from "./template-picker";
import { UndoContext, type Undo } from "./use-content";

const statusText: Record<SaveStatus, string> = {
  loading: "Đang mở bản nháp…",
  saving: "Đang lưu…",
  saved: "Đã lưu trên máy này",
  error: "Chưa lưu được",
  unreadable: "Không mở được bản nháp cũ",
};

export function Editor() {
  const { status, draft } = useDraft();
  const template = findTemplate(draft.templateId);
  const [tab, setTab] = useState<"edit" | "view">("edit");
  const [undo, setUndo] = useState<Undo | null>(null);
  const form = useRef<HTMLDivElement>(null);
  const { content } = draft;
  const eventOrder = useEventOrder(content.events);
  const album = useAlbumEdit(content.photos);
  const loading = status === "loading";
  const issues = findIssues(content, todayInVietnam());
  const steps = content.events.reduce((sum, e) => sum + e.schedule.length, 0);
  const section = { issues, hidden: content.hidden };

  function goTo(id: EditorSection) {
    setTab("edit");
    // Đợi tab Sửa hiện ra rồi mới cuộn được tới phần cần sửa.
    requestAnimationFrame(() => {
      const target = form.current?.querySelector<HTMLDetailsElement>(`#phan-${id}`);
      if (!target) return;
      target.open = true;
      target.scrollIntoView({ block: "start" });
      target.querySelector("summary")?.focus({ preventScroll: true });
    });
  }

  return (
    <UndoContext value={setUndo}>
      <header className="sticky top-0 z-20 glass-bar max-lg:pb-2">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 px-4 py-2.5 lg:px-6">
          <Link href="/" aria-label="Wedora, về trang chủ" className="flex min-h-11 items-center"><Logo /></Link>
          {/* Ngắt dòng: trên điện thoại, trạng thái lưu và tài khoản nằm ở dòng thứ hai. */}
          <div aria-hidden="true" className="order-2 basis-full lg:hidden" />
          <p role="status" className="order-3 min-w-0 flex-1 text-sm text-muted-foreground lg:order-none lg:flex-none">{statusText[status]}{status === "saved" && draft.published && draft.changed && ", khách chưa thấy thay đổi mới"}</p>
          <div className="ml-auto flex items-center gap-3">
            <Button asChild variant="outline" className="max-lg:hidden"><Link href="/tao-thiep/xem">Xem toàn màn hình</Link></Button>
            <PublishDialog draft={draft} issues={issues} onGoTo={goTo} />
          </div>
          <div className="order-3 flex items-center gap-2 lg:order-none"><HelpButton kind="inline" /><AccountMenu>{draft.published && <Link href="/khach-moi" className="flex min-h-11 items-center font-medium underline underline-offset-4">Khách mời</Link>}</AccountMenu></div>
        </div>
        {status === "error" && (
          <div role="alert" className="flex flex-wrap items-center gap-3 border-t border-border bg-background px-4 py-2 text-destructive lg:px-6">
            <p>Trình duyệt không lưu được, có thể do hết chỗ hoặc đang ở chế độ ẩn danh. Đừng đóng trang này.</p>
            <Button variant="outline" onClick={() => void flush()}>Thử lưu lại</Button>
          </div>
        )}
        {status === "unreadable" && <p role="alert" className="border-t border-border bg-background px-4 py-2 text-destructive lg:px-6">Không mở được bản nháp cũ nên trang đang hiện nội dung mẫu. Tải lại trang để thử lần nữa.</p>}
        <div role="group" aria-label="Chế độ" className={`mx-4 lg:hidden ${segmentedTrack}`}>
          {(["edit", "view"] as const).map((t) => (
            <button key={t} type="button" aria-pressed={tab === t} onClick={() => { setTab(t); window.scrollTo({ top: 0, behavior: "instant" }); }} className={segment}>
              {t === "edit" ? <Pencil aria-hidden="true" className="size-4.5" /> : <Eye aria-hidden="true" className="size-4.5" />}
              {t === "edit" ? "Sửa" : "Xem"}
            </button>
          ))}
        </div>
      </header>

      {loading && <LogoLoader />}
      <main className="min-h-dvh bg-grouped lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(440px,1fr)]">
        <div ref={form} className={`px-4 pb-28 lg:px-6 ${tab === "view" ? "max-lg:hidden" : ""}`}>
          <fieldset disabled={loading} aria-busy={loading} className={`mx-auto max-w-[620px] min-w-0 ${loading ? "opacity-50" : ""}`}>
            <h1 className="pt-5 pl-1 text-title font-semibold">Sửa thiệp</h1>
            <MyShareLink weddingId={draft.published?.weddingId} />
            <TemplatePicker templateId={draft.templateId} content={content} />
            <SectionGroup>
              <Section icon={<ImageIcon />} color="rose" id="cover" title="Ảnh bìa" summary={content.coverPhoto ? "Ảnh của bạn" : "Tranh của mẫu"} {...section}><CoverPhotoForm content={content} templateId={draft.templateId} /></Section>
              <Section icon={<Heart />} color="plum" id="couple" title="Hai bạn" summary="Đã đủ" open {...section}><CoupleForm content={content} /></Section>
              <Section icon={<CalendarHeart />} color="gold" id="events" title="Lễ và tiệc" summary={`${content.events.length} lễ`} {...section}><EventsForm content={content} /></Section>
              <Section icon={<Clock />} color="blue" id="schedule" title="Lịch trình" summary={steps ? `${steps} mốc` : "Chưa thêm"} {...section}><ScheduleForm content={content} /></Section>
              <Section icon={<UserCheck />} color="green" id="rsvp" title="Xác nhận tham dự" summary={content.rsvp.deadline ? `Hạn ${shortDate(content.rsvp.deadline)}` : "Đang nhận"} {...section}><RsvpSettingsForm content={content} /></Section>
              <Section icon={<HouseHeart />} color="plum" id="families" title="Gia đình hai bên" summary="Đã xem" {...section}><FamiliesForm content={content} /></Section>
              <Section icon={<MailOpen />} color="rose" id="invitation" title="Lời mời" summary={content.invitation.trim() ? "Đã có" : "Để trống"} {...section}><InvitationForm content={content} /></Section>
            </SectionGroup>
            <SectionGroup>
              <Section icon={<Images />} color="blue" id="photos" title="Album" summary={content.photos.length ? `${content.photos.length} ảnh${content.photos.some(isDemoPhoto) ? " mẫu" : ""}` : "Chưa thêm"} {...section}><PhotosForm content={content} templateId={draft.templateId} /></Section>
              <Section icon={<BookHeart />} color="rose" id="story" title="Chuyện tình yêu" summary={content.story.length ? `${content.story.length} mốc` : "Chưa thêm"} {...section}><StoryForm content={content} /></Section>
              <Section icon={<Gift />} color="gold" id="gifts" title="Mừng cưới" summary={content.gifts.length ? `${content.gifts.length} tài khoản` : "Chưa thêm"} {...section}><GiftsForm content={content} /></Section>
            </SectionGroup>
            <SectionGroup>
              <Section icon={<Music />} color="plum" id="mood" title="Nhạc và hiệu ứng" summary={content.music === "auto" ? "Theo mẫu" : content.music === "off" ? "Không có nhạc" : musicTracks[content.music].name} {...section}><MoodForm content={content} templateId={draft.templateId} /></Section>
            </SectionGroup>
            <Button
              variant="outline"
              className="mt-5 min-h-14 w-full bg-background text-destructive"
              onClick={() => {
                if (!window.confirm("Xoá toàn bộ nội dung và ảnh đã nhập, rồi bắt đầu lại từ thiệp mẫu? Không thể hoàn tác.")) return;
                setUndo(null);
                updateDraft(newDraft);
              }}
            >
              <Trash2 aria-hidden="true" className="size-5" />Xoá bản nháp và làm lại
            </Button>
          </fieldset>
        </div>
        <section aria-label="Xem trước" className={`max-lg:pb-28 max-md:[--bottom-bar:88px] lg:sticky lg:top-[65px] lg:h-[calc(100dvh-65px)] lg:overflow-y-auto lg:py-8 ${tab === "edit" ? "max-lg:hidden" : ""}`}>
          <p className="mx-auto max-w-[480px] px-4 py-3 text-sm lg:w-[390px] lg:px-0 lg:pt-0">Bấm vào chữ, ngày hoặc giờ có viền nét đứt để sửa ngay trên thiệp. Bấm vào ảnh trong album để đổi chỗ hoặc xoá. Thêm lễ, mốc giờ hay chuyện tình yêu thì vào phần Sửa.</p>
          <div className={`mx-auto w-full max-w-[480px] lg:w-[390px] lg:overflow-clip lg:rounded-3xl ${loading ? "opacity-50" : ""}`}>
            <Invitation template={template} content={content} rsvp={RsvpSection({ content: content, theme: template.theme })} edit={loading ? undefined : createEdit(content, eventOrder.onActive)} eventOrder={eventOrder.order} album={loading ? undefined : album} coverAction={loading ? undefined : <CoverPhotoButton />} />
          </div>
        </section>
      </main>

      <UndoToast label={undo?.label} onUndo={() => { undo?.restore(); setUndo(null); }} onClose={() => setUndo(null)} />
      <CoupleTabBar />
    </UndoContext>
  );
}
