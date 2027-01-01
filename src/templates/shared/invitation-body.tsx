import type { ComponentType, ReactNode } from "react";
import { coverNames, eventHosts, sortedEvents, type Person, type Photo, type SectionKey, type WeddingContent } from "@/lib/wedding-view";
import { plainText, type AlbumEdit, type EditText } from "./edit-text";
import { EventItem } from "./event-item";
import { Gifts } from "./gifts";
import { Greeting } from "./greeting";
import { Band } from "./band";
import { placePhotos } from "./photo-slots";
import type { TemplateTheme } from "./theme";
import { EventSchedule, StoryTimeline } from "./timeline";

function Family({ side, person, theme, edit }: { side: "groom" | "bride"; person: Person; theme: TemplateTheme; edit?: EditText }) {
  const text = edit ?? plainText;
  const lines = (["father", "mother", "hometown"] as const).filter((field) => edit || person[field].trim());
  return (
    <div className={`reveal flex min-w-0 flex-col gap-1 text-base wrap-break-word ${theme.families.card}`}>
      <h3 className={`${theme.heading} ${theme.families.side}`}>{eventHosts[side]}</h3>
      {lines.map((field) => <p key={field}>{text({ item: side, field }, person[field])}</p>)}
      <p className={`mt-auto pt-3 leading-tight ${theme.heading} ${theme.families.name}`}>{text({ item: side, field: "fullName" }, person.fullName || (edit ? "" : person.displayName))}</p>
      <p>{text({ item: side, field: "rank" }, person.rank)}</p>
    </div>
  );
}

/**
 * Phần dưới bìa, dùng chung bố cục cho các mẫu. Phần nào không có nội dung thì tự ẩn.
 * Khi đang sửa (`edit`), chỗ còn trống vẫn hiện để bấm vào điền.
 */
export function InvitationBody({ content, theme, Marker, Ornament, guest, nameScope, rsvp, wishes, edit, eventOrder, album, report, credit = true }: { content: WeddingContent; theme: TemplateTheme; Marker: ComponentType; /** Hình nhỏ trên mỗi tiêu đề */ Ornament: ComponentType; guest?: string; nameScope?: string; rsvp?: ReactNode; wishes?: ReactNode; edit?: EditText; eventOrder?: string[]; album?: AlbumEdit; report?: ReactNode; credit?: boolean }) {
  const text = edit ?? plainText;
  const shown = (key: SectionKey) => !content.hidden.includes(key);
  const couple = coverNames(content).join(" & ");
  const events = eventOrder ? [...content.events].sort((a, b) => eventOrder.indexOf(a.id) - eventOrder.indexOf(b.id)) : sortedEvents(content.events);
  const scheduled = events.filter((e) => e.schedule.some((s) => edit || s.title.trim()));
  const story = content.story.filter((s) => edit || `${s.title}${s.text}`.trim());
  const gifts = content.gifts.filter((g) => edit || g.qr || g.account.trim());
  const families = [
    <Family key="groom" side="groom" person={content.groom} theme={theme} edit={edit} />,
    <Family key="bride" side="bride" person={content.bride} theme={theme} edit={edit} />,
  ];
  if (content.firstFamily === "bride") families.reverse();

  const heading = (tone: "page" | "alt", text: string) => (
    <div className={`mb-7 ${theme.title}`}>
      <span aria-hidden="true" className={`mb-2 inline-block ${tone === "page" ? theme.accent : theme.altAccent}`}><Ornament /></span>
      <h2 className={`${theme.heading} ${tone === "page" ? theme.accent : theme.altAccent}`}>{text}</h2>
    </div>
  );
  // Gom các phần có hiện trước, để biết hai dải kề nhau có khác màu mà vẽ đường nối.
  const bands: { key: string; /** Tên phần cho trình sửa, khi khác `key` */ part?: string; tone: "page" | "alt"; label?: string; className?: string; body: ReactNode }[] = [];
  if (edit || guest || content.invitation.trim()) bands.push({ key: "invitation", tone: "page", className: "px-6 pt-12 pb-16 text-center", body: (
    <>
      <Greeting guest={guest} nameScope={nameScope} className={`${theme.heading} ${theme.accent}`} />
      <p className="reveal whitespace-pre-line wrap-break-word">{text({ item: "invitation" }, content.invitation)}</p>
    </>
  ) });
  if (shown("families")) bands.push({ key: "families", tone: "alt", className: "px-[18px] pt-12 pb-16", body: <div className={theme.families.grid}>{families}</div> });
  if (events.length > 0) bands.push({ key: "events", tone: "page", body: (
    <>
      {heading("page", "Lễ và tiệc")}
      <ul className={theme.events.list}>
        {events.map((e) => <EventItem key={e.id} event={e} theme={theme} couple={couple} showHost={events.some((x) => x.host !== "both")} edit={edit} />)}
      </ul>
    </>
  ) });
  if (shown("schedule") && scheduled.length > 0) bands.push({ key: "schedule", tone: "page", className: "px-6 pt-2 pb-16", body: (
    <>
      {heading("page", "Lịch trình")}
      {scheduled.map((e) => <EventSchedule key={e.id} event={e} theme={theme} Marker={Marker} order={eventOrder} edit={edit} />)}
    </>
  ) });
  if (rsvp) bands.push({ key: "rsvp", tone: "alt", body: <>{heading("alt", "Bạn sẽ đến chứ?")}{rsvp}</> });
  if (shown("story") && story.length > 0) bands.push({ key: "story", tone: rsvp ? "page" : "alt", body: (
    <>
      {heading(rsvp ? "page" : "alt", "Chuyện của hai chúng tôi")}
      <StoryTimeline items={story} theme={theme} Marker={Marker} onAlt={!rsvp} edit={edit} />
    </>
  ) });
  const { after, rest } = placePhotos(shown("photos") ? content.photos : [], bands.map((b) => b.key));
  const frame = (p: Photo, i: number, wide: boolean) => (
    <div key={p.id} className={`reveal relative ${wide ? theme.album.wide : theme.album.item}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh đã được nén và tạo sẵn các cỡ */}
      <img src={p.src} srcSet={p.srcSet} sizes={wide ? "(min-width: 480px) 480px, 100vw" : "(min-width: 480px) 240px, 50vw"} width={p.width} height={p.height} alt={`Ảnh cưới ${i + 1}`} loading="lazy" decoding="async" className={`block w-full bg-current/10 object-cover ${wide ? theme.album.wideImage : theme.album.image}`} />
      {album?.photo(p, i)}
    </div>
  );
  if (shown("photos") && (album || rest.length > 0)) bands.push({ key: "photos", tone: "page", label: "Ảnh cưới", className: "pt-6 pb-14", body: (
    <>
      {/* Ảnh đầu tiên, và ảnh lẻ cuối cùng, chiếm trọn hàng để không để lại ô trống. */}
      {rest.length > 0 && <div className={theme.album.grid}>{rest.map((p, i) => frame(p, after.size + i, i === 0 || (i === rest.length - 1 && rest.length % 2 === 0)))}</div>}
      {album && <div className="mt-4 px-1">{album.add}</div>}
    </>
  ) });
  if (wishes) bands.push({ key: "wishes", tone: "page", body: <>{heading("page", "Lời chúc")}{wishes}</> });
  if (shown("gifts") && gifts.length > 0) bands.push({ key: "gifts", tone: "alt", body: (
    <>
      {heading("alt", "Mừng cưới")}
      <div className="text-center">
        <p className="mb-5">Nếu ở xa, bạn có thể gửi lời mừng đến hai chúng tôi.</p>
        <Gifts items={gifts} buttonShape={theme.button} edit={edit} />
      </div>
    </>
  ) });

  // Khung ảnh của các mẫu vẽ trên màu `page`, nên ảnh xen giữa luôn nằm trên màu này. Vài mẫu kéo album lên sát ảnh đầu (`-mb`), ảnh đứng một mình thì không.
  const photoAfter = (key: string): typeof bands => {
    const slot = after.get(key);
    return slot ? [{ key: `photo-${slot.index}`, part: "photos", tone: "page", body: <div className={`${theme.album.grid} [&>*]:mb-0!`}>{frame(slot.photo, slot.index, true)}</div> }] : [];
  };
  const all = [...photoAfter("start"), ...bands.flatMap((b) => [b, ...photoAfter(b.key)])].map((b, i, list) => {
    // Khoảng cách quanh ảnh: liền màu thì chỉ cần khoảng trống của phần bên cạnh, khác màu thì chừa chỗ cho mép nối.
    const spacing = `${i > 0 && list[i - 1]!.tone === "page" ? "pt-0" : "pt-14"} ${list[i + 1]?.tone === "page" ? "pb-6" : "pb-16"}`;
    return b.key.startsWith("photo-") ? { ...b, className: spacing } : b;
  });

  return (
    <div className="text-[17px] leading-normal">
      {all.map(({ key, body, ...band }, i) => <Band key={key} part={key} {...band} theme={theme} joined={i === 0 || all[i - 1]!.tone === band.tone}>{body}</Band>)}
      <footer>
        <Band theme={theme} tone="page" joined={all.at(-1)?.tone !== "alt"} className="px-6 pt-9 pb-12 text-center text-base">
          <span aria-hidden="true" className={`mb-3 inline-block ${theme.accent}`}><Ornament /></span>
          <p className={`text-[32px] leading-tight text-balance wrap-break-word ${theme.heading} ${theme.accent}`}>{couple}</p>
          {credit && <p className="mt-5">Tạo bằng Wedora</p>}
          {report && <div className="mt-2">{report}</div>}
        </Band>
      </footer>
    </div>
  );
}
