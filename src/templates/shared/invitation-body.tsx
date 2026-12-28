import type { ComponentType, ReactNode } from "react";
import { coverNames, eventHosts, sortedEvents, type Person, type SectionKey, type WeddingContent } from "@/lib/wedding-view";
import { CopyButton } from "./copy-button";
import { plainText, type AlbumEdit, type EditText } from "./edit-text";
import { EventItem } from "./event-item";
import type { TemplateTheme } from "./theme";
import { EventSchedule, StoryTimeline } from "./timeline";

const title = "text-[34px] leading-[1.15]";

function Family({ side, person, theme, edit }: { side: "groom" | "bride"; person: Person; theme: TemplateTheme; edit?: EditText }) {
  const text = edit ?? plainText;
  const lines = (["father", "mother", "hometown"] as const).filter((field) => edit || person[field].trim());
  return (
    <div className="reveal flex min-w-0 flex-col gap-1 text-base wrap-break-word">
      <h3 className={`text-[22px] ${theme.heading} ${theme.altAccent}`}>{eventHosts[side]}</h3>
      {lines.map((field) => <p key={field}>{text({ item: side, field }, person[field])}</p>)}
      <p className={`mt-auto pt-3.5 text-[22px] leading-tight ${theme.heading}`}>{text({ item: side, field: "fullName" }, person.fullName || (edit ? "" : person.displayName))}</p>
      <p>{text({ item: side, field: "rank" }, person.rank)}</p>
    </div>
  );
}

/**
 * Phần dưới bìa, dùng chung bố cục cho các mẫu. Phần nào không có nội dung thì tự ẩn.
 * Khi đang sửa (`edit`), chỗ còn trống vẫn hiện để bấm vào điền.
 */
export function InvitationBody({ content, theme, Marker, rsvp, edit, eventOrder, album }: { content: WeddingContent; theme: TemplateTheme; Marker: ComponentType; rsvp?: ReactNode; edit?: EditText; eventOrder?: string[]; album?: AlbumEdit }) {
  const text = edit ?? plainText;
  const shown = (key: SectionKey) => !content.hidden.includes(key);
  const couple = coverNames(content).join(" & ");
  const events = eventOrder ? [...content.events].sort((a, b) => eventOrder.indexOf(a.id) - eventOrder.indexOf(b.id)) : sortedEvents(content.events);
  const scheduled = events.filter((e) => e.schedule.some((s) => edit || s.title.trim()));
  const story = content.story.filter((s) => edit || `${s.title}${s.text}`.trim());
  const gifts = content.gifts.filter((g) => edit || g.account.trim());
  const families = [
    <Family key="groom" side="groom" person={content.groom} theme={theme} edit={edit} />,
    <Family key="bride" side="bride" person={content.bride} theme={theme} edit={edit} />,
  ];
  if (content.firstFamily === "bride") families.reverse();

  return (
    <div className="text-[17px] leading-normal">
      {(edit || content.invitation.trim()) && (
        <section className={`px-6 py-11 text-center ${theme.page}`}>
          <p className="reveal whitespace-pre-line wrap-break-word">{text({ item: "invitation" }, content.invitation)}</p>
        </section>
      )}
      {shown("families") && <section className={`grid grid-cols-2 gap-3 px-[18px] py-11 ${theme.alt}`}>{families}</section>}
      {events.length > 0 && (
        <section className={`px-6 pt-11 pb-3 ${theme.page}`}>
          <h2 className={`mb-5 ${title} ${theme.heading}`}>Lễ và tiệc</h2>
          <ul>
            {events.map((e) => (
              <EventItem key={e.id} event={e} theme={theme} couple={couple} showHost={events.some((x) => x.host !== "both")} edit={edit} />
            ))}
          </ul>
        </section>
      )}
      {shown("schedule") && scheduled.length > 0 && (
        <section className={`px-6 pt-5 pb-11 ${theme.page}`}>
          <h2 className={`${title} ${theme.heading}`}>Lịch trình</h2>
          {scheduled.map((e) => <EventSchedule key={e.id} event={e} theme={theme} Marker={Marker} order={eventOrder} edit={edit} />)}
        </section>
      )}
      {rsvp && (
        <section className={`px-6 py-11 ${theme.alt}`}>
          <h2 className={`mb-3 ${title} ${theme.heading} ${theme.altAccent}`}>Bạn sẽ đến chứ?</h2>
          {rsvp}
        </section>
      )}
      {shown("story") && story.length > 0 && (
        <section className={`px-6 py-11 ${rsvp ? theme.page : theme.alt}`}>
          <h2 className={`mb-7 ${title} ${theme.heading} ${rsvp ? theme.accent : theme.altAccent} ${theme.timeline.layout === "center" ? "text-center" : ""}`}>Chuyện của hai chúng tôi</h2>
          <StoryTimeline items={story} theme={theme} Marker={Marker} onAlt={!rsvp} edit={edit} />
        </section>
      )}
      {shown("photos") && (album || content.photos.length > 0) && (
        <section aria-label="Ảnh cưới" className={`grid grid-cols-2 gap-1 py-1 ${theme.page}`}>
          {content.photos.map((p, i) => {
            // Ảnh đầu tiên, và ảnh lẻ cuối cùng, chiếm trọn hàng để không để lại ô trống.
            const wide = i === 0 || (i === content.photos.length - 1 && content.photos.length % 2 === 0);
            return (
              <div key={p.id} className={`reveal relative ${wide ? "col-span-2" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- ảnh đã được nén và tạo sẵn các cỡ */}
                <img src={p.src} srcSet={p.srcSet} sizes={wide ? "(min-width: 480px) 480px, 100vw" : "(min-width: 480px) 240px, 50vw"} width={p.width} height={p.height} alt={`Ảnh cưới ${i + 1}`} loading="lazy" decoding="async" className={`block w-full bg-current/10 object-cover ${wide ? "max-h-[600px]" : "aspect-[4/5]"}`} />
                {album?.photo(p, i)}
              </div>
            );
          })}
          {album && <div className="col-span-2">{album.add}</div>}
        </section>
      )}
      {shown("gifts") && gifts.length > 0 && (
        <section className={`px-6 py-11 text-center ${theme.alt}`}>
          <h2 className={`${title} ${theme.heading} ${theme.altAccent}`}>Mừng cưới</h2>
          <p className="mt-3 mb-5">Nếu ở xa, bạn có thể gửi lời mừng đến hai chúng tôi.</p>
          <details>
            <summary className="mx-auto flex min-h-12 w-fit items-center rounded border border-current px-6">Xem thông tin chuyển khoản</summary>
            <ul className="mt-6 flex flex-col gap-7">
              {gifts.map((g) => (
                <li key={g.id} className="flex flex-col items-center gap-1 wrap-break-word">
                  <p className="font-semibold">{text({ item: "gifts", id: g.id, field: "owner" }, g.owner)}</p>
                  <p>{text({ item: "gifts", id: g.id, field: "bank" }, g.bank)}</p>
                  <p className={`mb-2 text-2xl font-semibold break-all ${edit ? "" : "select-all"}`}>{text({ item: "gifts", id: g.id, field: "account" }, g.account)}</p>
                  <CopyButton text={g.account.replace(/\s/g, "")} label={`số tài khoản của ${g.owner}`} />
                </li>
              ))}
            </ul>
          </details>
        </section>
      )}
      <footer className={`px-6 pt-9 pb-12 text-center text-base ${theme.page}`}>
        <p className={`text-[28px] leading-tight wrap-break-word ${theme.heading} ${theme.accent}`}>{couple}</p>
        <p className="mt-5">Tạo bằng Wedora</p>
      </footer>
    </div>
  );
}
