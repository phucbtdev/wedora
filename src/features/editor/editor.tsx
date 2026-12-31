"use client";

import { BookHeart, CalendarHeart, Clock, Eye, Gift, Heart, HouseHeart, Image as ImageIcon, Images, MessageCircleHeart, MailOpen, Music, Pencil, Trash2, UserCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo, LogoMark } from "@/components/logo";
import { LogoLoader } from "@/components/logo-loader";
import { HelpButton } from "@/components/help-button";
import { CoupleTabBar } from "@/features/publish/couple-tab-bar";
import { Button } from "@/components/ui/button";
import { segment, segmentedTrack } from "@/components/ui/segmented";
import { UndoToast } from "@/components/undo-toast";
import { MyShareLink } from "@/features/publish/share-link";
import { shortDate, todayInVietnam } from "@/lib/dates";
import { isDemoPhoto } from "@/lib/demo-wedding";
import { trackOf, type MusicLibrary } from "@/lib/music";
import { AccountMenu } from "@/features/publish/account-menu";
import { RsvpSection } from "@/features/rsvp/rsvp-section";
import { WishSection } from "@/features/wishes/wish-section";
import { findTemplate } from "@/templates";
import type { CatalogItem } from "@/templates/catalog";
import { Invitation } from "@/templates/invitation";
import { GiftsForm } from "./gifts-form";
import { WishSettings } from "./wish-settings";
import { CoupleForm, EventsForm, FamiliesForm, InvitationForm, RsvpSettingsForm } from "./content-forms";
import { CoverPhotoButton, CoverPhotoForm } from "./cover-photo-form";
import { newDraft, withTemplate } from "./draft";
import { flush, updateDraft, useDraft, type SaveStatus } from "./draft-store";
import { useAlbumEdit } from "./album-on-invitation";
import { createEdit } from "./editable-text";
import { useEventOrder } from "./use-event-order";
import { findIssues, type EditorSection } from "./issues";
import { MoodForm } from "./mood-form";
import { PhotosForm } from "./photos-form";
import { ProgressCard } from "./progress-card";
import { PublishDialog } from "./publish-dialog";
import { Section, SectionGroup } from "./section";
import { ScheduleForm } from "./schedule-form";
import { StoryForm } from "./story-form";
import { TemplateCard } from "./template-card";
import { TemplateFlip } from "./template-flip";
import { TemplateSheet } from "./template-sheet";
import { UndoContext, type Undo } from "./use-content";
import { usePreviewSync } from "./use-preview-sync";

const statusText: Record<SaveStatus, string> = {
  loading: "Đang mở bản nháp…",
  saving: "Đang lưu…",
  saved: "Đã lưu trên máy này",
  error: "Chưa lưu được",
  unreadable: "Không mở được bản nháp cũ",
};

export function Editor({ catalog, library, freePhotos }: { catalog: CatalogItem[]; library: MusicLibrary; /** Số ảnh của gói miễn phí */ freePhotos: number }) {
  const { status, draft } = useDraft();
  const template = findTemplate(draft.templateId);
  const [tab, setTab] = useState<"edit" | "view">("edit");
  const [undo, setUndo] = useState<Undo | null>(null);
  const [choosing, setChoosing] = useState(false);
  const form = useRef<HTMLDivElement>(null);
  const chooser = useRef<HTMLElement | null>(null);
  const { preview, follow, switching } = usePreviewSync();
  const { content } = draft;
  const track = trackOf(library, template, content.music);
  const eventOrder = useEventOrder(content.events);
  const album = useAlbumEdit(content.photos);
  const loading = status === "loading";
  const issues = findIssues(content, todayInVietnam());
  const steps = content.events.reduce((sum, e) => sum + e.schedule.length, 0);
  const section = { issues, hidden: content.hidden, onOpen: follow };
  // Mẫu vừa bị ẩn mà bản nháp đang dùng thì vẫn hiện, để không có lựa chọn nào biến mất dưới tay người dùng.
  const choices = catalog.filter((t) => t.visible || t.id === template.id);
  const free = catalog.some((t) => t.id === template.id && t.free);

  function choose(id: string) {
    setChoosing(false);
    if (id === draft.templateId) return;
    const before = draft.templateId;
    updateDraft((d) => withTemplate(d, id));
    setUndo({ label: `Đã đổi sang mẫu ${findTemplate(id).name}.`, restore: () => updateDraft((d) => withTemplate(d, before)), template: true });
  }

  function flip(id: string) {
    updateDraft((d) => withTemplate(d, id));
    setUndo((u) => (u?.template ? null : u));
  }

  useEffect(() => {
    if (!undo?.template) return;
    const timer = setTimeout(() => setUndo(null), 6000);
    return () => clearTimeout(timer);
  }, [undo]);

  const openChooser = () => {
    chooser.current = document.activeElement as HTMLElement | null;
    setChoosing(true);
  };

  function switchTab(next: "edit" | "view") {
    if (next === tab) return;
    switching(next);
    setTab(next);
  }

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
        <div className="flex items-center gap-3 px-4 py-2 lg:px-6">
          <Link href="/" aria-label="Wedora, về trang chủ" className="flex min-h-11 min-w-11 items-center">
            {/* Trên điện thoại chỉ còn biểu tượng, để đầu trang gọn trong một hàng. */}
            <LogoMark className="h-6 w-8.5 text-primary lg:hidden" />
            <span className="max-lg:hidden"><Logo /></span>
          </Link>
          <Button asChild variant="outline" className="ml-auto max-lg:hidden"><Link href="/tao-thiep/xem">Xem toàn màn hình</Link></Button>
          <div className="flex items-center gap-2 max-lg:ml-auto lg:gap-3">
            <HelpButton kind="inline" />
            <PublishDialog draft={draft} templateFree={free} issues={issues} onGoTo={goTo} />
            <AccountMenu>{draft.published && <Link href="/khach-moi" className="flex min-h-11 items-center font-medium underline underline-offset-4 max-md:hidden">Khách mời</Link>}</AccountMenu>
          </div>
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
            <button key={t} type="button" aria-pressed={tab === t} onClick={() => switchTab(t)} className={segment}>
              {t === "edit" ? <Pencil aria-hidden="true" className="size-4.5" /> : <Eye aria-hidden="true" className="size-4.5" />}
              {t === "edit" ? "Sửa" : "Xem"}
            </button>
          ))}
        </div>
      </header>

      {loading && <LogoLoader />}
      <main className="min-h-dvh bg-grouped lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(440px,1fr)] lg:grid-rows-[auto_1fr]">
        <div className="px-4 pt-4 lg:px-6 lg:pt-6">
          <div className="mx-auto flex max-w-[620px] flex-wrap items-baseline justify-between gap-x-3 px-1">
            <h1 className={`text-title font-semibold ${tab === "view" ? "max-lg:hidden" : ""}`}>Sửa thiệp</h1>
            <p role="status" className="text-sm text-muted-foreground">{statusText[status]}{status === "saved" && draft.published && draft.changed && ", khách chưa thấy thay đổi mới"}</p>
          </div>
        </div>
        <div ref={form} className={`px-4 pb-28 lg:col-start-1 lg:px-6 ${tab === "view" ? "max-lg:hidden" : ""}`}>
          <fieldset disabled={loading} aria-busy={loading} className={`mx-auto max-w-[620px] min-w-0 ${loading ? "opacity-50" : ""}`}>
            <MyShareLink weddingId={draft.published?.weddingId} />
            <div className="mt-4 overflow-clip rounded-3xl bg-background">
              <TemplateCard template={template} free={free} content={content} onChange={openChooser} />
              {!loading && <ProgressCard issues={issues} onGoTo={goTo} />}
            </div>
            <SectionGroup title="Thông tin chính">
              <Section icon={<Heart />} id="couple" summary="Đã đủ" open {...section}><CoupleForm content={content} /></Section>
              <Section icon={<CalendarHeart />} id="events" summary={`${content.events.length} lễ`} {...section}><EventsForm content={content} /></Section>
              <Section icon={<HouseHeart />} id="families" summary="Đã xem" {...section}><FamiliesForm content={content} /></Section>
              <Section icon={<MailOpen />} id="invitation" summary={content.invitation.trim() ? "Đã có" : "Để trống"} {...section}><InvitationForm content={content} /></Section>
            </SectionGroup>
            <SectionGroup title="Ảnh và câu chuyện">
              <Section icon={<ImageIcon />} id="cover" summary={content.coverPhoto ? "Ảnh của bạn" : "Tranh của mẫu"} {...section}><CoverPhotoForm content={content} templateId={draft.templateId} /></Section>
              <Section icon={<Images />} id="photos" summary={content.photos.length ? `${content.photos.length} ảnh${content.photos.some(isDemoPhoto) ? " mẫu" : ""}` : "Chưa thêm"} {...section}><PhotosForm content={content} templateId={draft.templateId} freePhotos={freePhotos} /></Section>
              <Section icon={<BookHeart />} id="story" summary={content.story.length ? `${content.story.length} mốc` : "Chưa thêm"} {...section}><StoryForm content={content} /></Section>
              <Section icon={<Clock />} id="schedule" summary={steps ? `${steps} mốc` : "Chưa thêm"} {...section}><ScheduleForm content={content} /></Section>
            </SectionGroup>
            <SectionGroup title="Tuỳ chọn">
              <Section icon={<UserCheck />} id="rsvp" summary={content.rsvp.deadline ? `Hạn ${shortDate(content.rsvp.deadline)}` : "Đang nhận"} {...section}><RsvpSettingsForm content={content} /></Section>
              <Section icon={<MessageCircleHeart />} id="wishes" summary="Đang nhận" {...section}><WishSettings published={Boolean(draft.published)} /></Section>
              <Section icon={<Gift />} id="gifts" summary={content.gifts.length ? `${content.gifts.length} tài khoản` : "Chưa thêm"} {...section}><GiftsForm content={content} /></Section>
              <Section icon={<Music />} id="mood" summary={content.music === "auto" ? "Theo mẫu" : (track?.name ?? "Không có nhạc")} {...section}><MoodForm library={library} content={content} templateId={draft.templateId} /></Section>
            </SectionGroup>
            <Button
              variant="ghost"
              className="mt-6 w-full text-destructive"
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
        <section ref={preview} aria-label="Xem trước" className={`max-lg:pb-28 lg:scroll-smooth motion-reduce:scroll-auto max-lg:[&_[data-part]]:scroll-mt-32 max-md:[--bottom-bar:88px] lg:sticky lg:top-[61px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-[calc(100dvh-61px)] lg:overflow-y-auto lg:py-8 ${tab === "edit" ? "max-lg:hidden" : ""}`}>
          <TemplateFlip choices={choices} current={template.id} disabled={loading} onFlip={flip} onChoose={openChooser} />
          <p className="mx-auto max-w-[480px] px-5 pt-2 pb-3 text-center text-sm text-muted-foreground lg:w-[390px] lg:px-0">Bấm vào chữ hoặc ảnh để sửa ngay trên thiệp.</p>
          <div className={`mx-auto w-full max-w-[480px] lg:w-[390px] lg:overflow-clip lg:rounded-3xl ${loading ? "opacity-50" : ""}`}>
            <Invitation music={track?.src ?? null} template={template} content={content} wishes={WishSection({ content, theme: template.theme })} rsvp={RsvpSection({ content: content, theme: template.theme })} edit={loading ? undefined : createEdit(content, eventOrder.onActive)} eventOrder={eventOrder.order} album={loading ? undefined : album} coverAction={loading ? undefined : <CoverPhotoButton />} />
          </div>
        </section>
      </main>

      <TemplateSheet open={choosing} choices={choices} current={template.id} content={content} onChoose={choose} onClose={() => setChoosing(false)} onClosed={() => chooser.current?.focus({ preventScroll: true })} />
      <UndoToast label={undo?.label} onUndo={() => { undo?.restore(); setUndo(null); }} onClose={() => setUndo(null)} />
      <CoupleTabBar />
    </UndoContext>
  );
}
