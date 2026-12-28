import type { ReactNode } from "react";
import { coverNames, sortedEvents, type Person, type SectionKey, type WeddingContent } from "@/lib/wedding-view";
import { CopyButton } from "./copy-button";
import { EventItem } from "./event-item";
import type { TemplateTheme } from "./theme";

const title = "text-[34px] leading-[1.15]";

function Family({ label, person, theme }: { label: string; person: Person; theme: TemplateTheme }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 text-base wrap-break-word">
      <h3 className={`text-[22px] ${theme.heading} ${theme.altAccent}`}>{label}</h3>
      {[person.father, person.mother, person.hometown].filter((s) => s.trim()).map((s, i) => <p key={i}>{s}</p>)}
      <p className={`mt-auto pt-3.5 text-[22px] leading-tight ${theme.heading}`}>{person.fullName || person.displayName}</p>
      <p>{person.rank}</p>
    </div>
  );
}

/** Phần dưới bìa, dùng chung bố cục cho các mẫu. Phần nào không có nội dung thì tự ẩn. */
export function InvitationBody({ content, theme, rsvp }: { content: WeddingContent; theme: TemplateTheme; rsvp?: ReactNode }) {
  const shown = (key: SectionKey) => !content.hidden.includes(key);
  const couple = coverNames(content).join(" & ");
  const events = sortedEvents(content.events);
  const story = content.story.filter((s) => `${s.title}${s.text}`.trim());
  const gifts = content.gifts.filter((g) => g.account.trim());
  const families = [
    <Family key="groom" label="Nhà trai" person={content.groom} theme={theme} />,
    <Family key="bride" label="Nhà gái" person={content.bride} theme={theme} />,
  ];
  if (content.firstFamily === "bride") families.reverse();

  return (
    <div className="text-[17px] leading-normal">
      {content.invitation.trim() && (
        <section className={`px-6 py-11 text-center ${theme.page}`}>
          <p className="whitespace-pre-line wrap-break-word">{content.invitation}</p>
        </section>
      )}
      {shown("families") && <section className={`grid grid-cols-2 gap-3 px-[18px] py-11 ${theme.alt}`}>{families}</section>}
      {events.length > 0 && (
        <section className={`px-6 pt-11 pb-3 ${theme.page}`}>
          <h2 className={`mb-5 ${title} ${theme.heading}`}>Lễ và tiệc</h2>
          <ul>
            {events.map((e) => (
              <EventItem key={e.id} event={e} theme={theme} couple={couple} showHost={events.some((x) => x.host !== "both")} />
            ))}
          </ul>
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
          <h2 className={`mb-6 ${title} ${theme.heading} ${rsvp ? theme.accent : theme.altAccent}`}>Chuyện của hai chúng tôi</h2>
          <ol className="flex flex-col gap-7 wrap-break-word">
            {story.map((s) => (
              <li key={s.id}>
                <p className="text-base font-semibold">{s.when}</p>
                <h3 className={`text-2xl leading-tight ${theme.heading}`}>{s.title}</h3>
                <p className="mt-1.5 whitespace-pre-line">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
      {shown("photos") && content.photos.length > 0 && (
        <section aria-label="Ảnh cưới" className={`grid grid-cols-2 gap-1 py-1 ${theme.page}`}>
          {content.photos.map((p, i) => {
            // Ảnh đầu tiên, và ảnh lẻ cuối cùng, chiếm trọn hàng để không để lại ô trống.
            const wide = i === 0 || (i === content.photos.length - 1 && content.photos.length % 2 === 0);
            return (
              // eslint-disable-next-line @next/next/no-img-element -- ảnh đã được nén và tạo sẵn các cỡ
              <img key={p.id} src={p.src} srcSet={p.srcSet} sizes={wide ? "(min-width: 480px) 480px, 100vw" : "(min-width: 480px) 240px, 50vw"} width={p.width} height={p.height} alt={`Ảnh cưới ${i + 1}`} loading="lazy" decoding="async" className={`w-full bg-current/10 object-cover ${wide ? "col-span-2 max-h-[600px]" : "aspect-[4/5]"}`} />
            );
          })}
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
                  <p className="font-semibold">{g.owner}</p>
                  <p>{g.bank}</p>
                  <p className="mb-2 text-2xl font-semibold break-all select-all">{g.account}</p>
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
