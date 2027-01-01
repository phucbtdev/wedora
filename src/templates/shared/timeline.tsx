import type { ComponentType, ReactNode } from "react";
import { shortDate } from "@/lib/dates";
import { sortedSchedule, type StoryItem, type WeddingEvent } from "@/lib/wedding-view";
import { plainText, type EditText } from "./edit-text";
import type { TemplateTheme } from "./theme";

type Look = { theme: TemplateTheme; /** Hình đánh dấu mỗi mốc */ Marker: ComponentType; edit?: EditText };

const Mark = ({ Marker, className }: { Marker: ComponentType; className: string }) => (
  <span aria-hidden="true" className={`grid size-9 place-items-center rounded-full ${className}`}><Marker /></span>
);

/** Chữ của một mốc. Mốc thiếu phần nào thì bỏ phần đó, trừ khi đang sửa. */
function Milestone({ item, theme, accent, edit, dated = true }: { item: StoryItem; theme: TemplateTheme; accent: string; edit?: EditText; /** Tắt khi mẫu tự bày ngày ở chỗ khác */ dated?: boolean }) {
  const slot = (field: "when" | "title" | "text") => (edit ? edit({ item: "story", id: item.id, field }, item[field]) : plainText({ item: "story", id: item.id, field }, item[field]));
  const has = (field: "when" | "title" | "text") => edit || item[field].trim();
  return (
    <>
      {dated && has("when") && <p className="text-base font-semibold">{slot("when")}</p>}
      {has("title") && <h3 className={`mt-0.5 text-2xl leading-tight ${theme.heading} ${accent}`}>{slot("title")}</h3>}
      {has("text") && <p className="mt-1.5 whitespace-pre-line">{slot("text")}</p>}
    </>
  );
}

type StoryProps = Look & { items: StoryItem[]; /** Dải nền đang đứng: `alt` khi phần xác nhận tham dự không hiện */ onAlt: boolean };

/** Chuyện tình yêu theo từng mốc. Mỗi mẫu chọn một cách bày trong `theme.timeline.layout`. */
export function StoryTimeline(props: StoryProps) {
  const layouts = { line: CardsOnLine, center: CenteredLine, path: WindingPath, cards: TiltedCards, index: NumberedList, medallions: Medallions, stairs: Staircase, pearls: PearlStrands, ribbon: SatinRibbon, moons: MoonPhases, chapters: Chapters, tags: HangingTags, folds: FoldedPaper, stem: FlowerStem, braid: SilkBraid, rings: GoldRings, plumes: GoldPlumes, growth: GrowingPearl, shots: GolfShots, spine: DragonSpine, facets: CutGem, discs: FloatingDiscs };
  const Layout = layouts[props.theme.timeline.layout];
  return <Layout {...props} />;
}

/** Đường thẳng bên trái, mỗi mốc là một tấm thiếp viền đôi. */
function CardsOnLine({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="wrap-break-word">
      {items.map((s) => (
        <li key={s.id} className="group relative pb-6 pl-12 last:pb-0">
          <span aria-hidden="true" className={`absolute top-0 bottom-0 left-[17px] border-l-2 group-first:top-6 group-last:bottom-auto group-last:h-6 group-only:hidden ${theme.timeline.line}`} />
          <Mark Marker={Marker} className="absolute top-4 left-0" />
          <div className={`reveal border-4 border-double px-4 py-4 ${theme.timeline.line} ${onAlt ? theme.page : theme.alt}`}>
            <Milestone item={s} theme={theme} accent={onAlt ? theme.accent : theme.altAccent} edit={edit} />
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Mốc nối nhau bằng một sợi mảnh ở giữa. */
function CenteredLine({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="text-center wrap-break-word">
      {items.map((s) => (
        <li key={s.id} className="group">
          <span aria-hidden="true" className={`mx-auto block h-10 w-0 border-l group-first:hidden ${theme.timeline.line}`} />
          <Mark Marker={Marker} className="mx-auto my-1" />
          <span aria-hidden="true" className={`mx-auto mb-3 block h-5 w-0 border-l ${theme.timeline.line}`} />
          <div className="reveal mb-4"><Milestone item={s} theme={theme} accent={onAlt ? theme.altAccent : theme.accent} edit={edit} /></div>
        </li>
      ))}
    </ol>
  );
}

const bend = "absolute h-1/2 w-1/2 border-dashed";

/** Lối mòn lượn qua lại hai bên. Mỗi mốc vẽ nửa khúc cua của mình, hai mốc kề nhau ghép thành một đường liền. */
function WindingPath({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="px-[17px] wrap-break-word">
      {items.map((s, i) => {
        const left = i % 2 === 0;
        const last = i === items.length - 1;
        return (
          <li key={s.id} className={`relative py-9 ${i ? "-mt-0.5" : "pt-2"} ${last ? "pb-2" : ""} ${left ? "pl-9" : "pr-9 text-right"}`}>
            <span aria-hidden="true" className={`${bend} top-0 ${left ? "left-0 border-l-2" : "right-0 border-r-2"} ${i ? `border-t-2 ${left ? "rounded-tl-4xl" : "rounded-tr-4xl"}` : ""} ${theme.timeline.line}`} />
            {!last && <span aria-hidden="true" className={`${bend} bottom-0 border-b-2 ${left ? "left-0 rounded-bl-4xl border-l-2" : "right-0 rounded-br-4xl border-r-2"} ${theme.timeline.line}`} />}
            <Mark Marker={Marker} className={`absolute top-1/2 -translate-y-1/2 ${left ? "-left-[17px]" : "-right-[17px]"} ${onAlt ? theme.alt : theme.page}`} />
            <div className="reveal"><Milestone item={s} theme={theme} accent={onAlt ? theme.altAccent : theme.accent} edit={edit} /></div>
          </li>
        );
      })}
    </ol>
  );
}

/** Những tấm bưu thiếp đặt nghiêng, chồng nhẹ lên nhau. */
function TiltedCards({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="flex flex-col gap-5 wrap-break-word">
      {items.map((s, i) => (
        <li key={s.id} className={`reveal ${i % 2 ? "pl-8" : "pr-8"}`}>
          <div className={`relative rounded-2xl px-5 py-5 shadow-lg ${i % 2 ? "rotate-[1.6deg] pl-14" : "-rotate-[1.6deg] pr-14"} ${onAlt ? theme.page : theme.alt}`}>
            <Mark Marker={Marker} className={`absolute top-4 ${i % 2 ? "left-3" : "right-3"}`} />
            <Milestone item={s} theme={theme} accent={onAlt ? theme.accent : theme.altAccent} edit={edit} />
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Mục lục tạp chí: số thứ tự lớn bên trái, kẻ ngang giữa các mốc. */
function NumberedList({ items, theme, onAlt, edit }: StoryProps) {
  return (
    <ol className="wrap-break-word">
      {items.map((s, i) => (
        <li key={s.id} className={`grid grid-cols-[72px_minmax(0,1fr)] gap-x-3 border-t py-6 ${theme.timeline.line}`}>
          <span aria-hidden="true" className={`text-[64px] leading-[0.85] ${theme.heading} ${onAlt ? theme.altAccent : theme.accent}`}>{i + 1}</span>
          <div className="reveal"><Milestone item={s} theme={theme} accent="" edit={edit} /></div>
        </li>
      ))}
    </ol>
  );
}

/** Khung bầu dục nối nhau bằng hai sợi ruy băng, hình đánh dấu nằm trên đỉnh khung. */
function Medallions({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="text-center wrap-break-word">
      {items.map((s) => (
        <li key={s.id} className="group">
          <span aria-hidden="true" className={`mx-auto block h-9 w-3 border-x-2 group-first:hidden ${theme.timeline.line}`} />
          <div className={`reveal relative mt-5 [border-radius:50%/70px] border-4 px-9 pt-10 pb-10 group-not-first:mt-4 ${theme.timeline.line} ${onAlt ? theme.page : theme.alt}`}>
            <Mark Marker={Marker} className="absolute -top-5 left-1/2 -translate-x-1/2" />
            <Milestone item={s} theme={theme} accent={onAlt ? theme.accent : theme.altAccent} edit={edit} />
          </div>
        </li>
      ))}
    </ol>
  );
}

const steps = ["pr-10", "px-5", "pl-10"];

/** Bậc thang: mỗi mốc lùi vào thêm một bậc, ba nét kẻ chạy dọc cạnh trái. */
function Staircase({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="flex flex-col gap-3 wrap-break-word">
      {items.map((s, i) => (
        <li key={s.id} className={`reveal ${steps[i % 3]}`}>
          <div className={`relative border-y-2 border-r-2 border-l-[10px] border-l-current px-5 py-5 ${theme.timeline.line} ${onAlt ? theme.page : theme.alt}`}>
            <span aria-hidden="true" className={`absolute inset-y-0 left-1.5 border-l-2 ${theme.timeline.line}`} />
            <Mark Marker={Marker} className="float-right -mt-1 ml-3" />
            <Milestone item={s} theme={theme} accent={onAlt ? theme.accent : theme.altAccent} edit={edit} />
          </div>
        </li>
      ))}
    </ol>
  );
}

const strand = "M4 5Q160 77 316 5";

/** Mỗi mốc treo dưới một chuỗi ngọc võng, hình đánh dấu là viên ở giữa chuỗi. */
function PearlStrands({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="flex flex-col gap-7 text-center wrap-break-word">
      {items.map((s) => (
        <li key={s.id}>
          <div aria-hidden="true" className="relative">
            <svg viewBox="0 0 320 50" className="block w-full overflow-visible" fill="none" strokeLinecap="round" strokeDasharray="0 11.2">
              <path d={strand} stroke="#B9AE9E" strokeWidth="10" /><path d={strand} stroke="#F3EEE7" strokeWidth="8.4" transform="translate(-.4 -.5)" /><path d={strand} stroke="#FFFFFF" strokeWidth="3.6" transform="translate(-1.2 -1.6)" />
            </svg>
            <Mark Marker={Marker} className="absolute -bottom-6 left-1/2 -translate-x-1/2" />
          </div>
          <div className="reveal mt-9 px-2"><Milestone item={s} theme={theme} accent={onAlt ? theme.altAccent : theme.accent} edit={edit} /></div>
        </li>
      ))}
    </ol>
  );
}

const satin = "bg-[linear-gradient(90deg,#8DB1DB,#E4F0FC_26%,#A9C8E9_50%,#EAF4FD_76%,#8DB1DB)]";

/** Một dải lụa chạy dọc bên trái, đuôi cắt chữ V ở mốc cuối; hình đánh dấu cài trên lụa. */
function SatinRibbon({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="wrap-break-word">
      {items.map((s) => (
        <li key={s.id} className="group relative pb-9 pl-16 last:pb-8">
          <span aria-hidden="true" className={`absolute inset-y-0 left-1 w-7 group-last:[clip-path:polygon(0_0,100%_0,100%_100%,50%_calc(100%-14px),0_100%)] ${satin}`} />
          <Mark Marker={Marker} className="absolute top-1 left-0" />
          <div className="reveal"><Milestone item={s} theme={theme} accent={onAlt ? theme.altAccent : theme.accent} edit={edit} /></div>
        </li>
      ))}
    </ol>
  );
}

/** Phần trăng sáng khi trăng đầy `full` phần (0 đến 1), trong khung bán kính 30. */
function moonlight(full: number) {
  const bulge = Math.round(Math.abs(2 * full - 1) * 300) / 10;
  return `M0 -30A30 30 0 0 1 0 30A${bulge} 30 0 0 ${full > 0.5 ? 1 : 0} 0 -30Z`;
}

/** Trăng đầy dần theo từng mốc, mốc cuối là trăng tròn. */
function MoonPhases({ items, theme, onAlt, edit }: StoryProps) {
  return (
    <ol className="wrap-break-word">
      {items.map((s, i) => (
        <li key={s.id} className="group relative min-h-24 pb-9 pl-[92px] last:pb-0">
          <span aria-hidden="true" className={`absolute top-[84px] bottom-1 left-[35px] border-l-4 border-dotted group-last:hidden ${theme.timeline.line}`} />
          <svg aria-hidden="true" viewBox="-36 -36 72 72" className="absolute top-0 left-0 size-[72px]">
            <circle r="35" fill="#FFFFFF" fillOpacity="0.7" /><circle r="30" fill="#EBA9BA" />
            <path d={moonlight(items.length === 1 ? 1 : 0.22 + (0.78 * i) / (items.length - 1))} fill="#FFF8F3" />
            <circle r="30" fill="none" stroke="#D9A08F" strokeWidth="1.500" />
          </svg>
          <div className="reveal"><Milestone item={s} theme={theme} accent={onAlt ? theme.altAccent : theme.accent} edit={edit} /></div>
        </li>
      ))}
    </ol>
  );
}

const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

/** Từng chương của một cuốn sách: số La Mã giữa hai nét kẻ, chữ canh giữa bên dưới. */
function Chapters({ items, theme, onAlt, edit }: StoryProps) {
  return (
    <ol className="flex flex-col gap-10 text-center wrap-break-word">
      {items.map((s, i) => (
        <li key={s.id}>
          <div aria-hidden="true" className={`mb-3 flex items-center gap-4 before:h-[5px] before:flex-1 before:border-y before:border-inherit after:h-[5px] after:flex-1 after:border-y after:border-inherit ${theme.timeline.line}`}>
            <span className={`font-serif text-[26px] leading-none tracking-widest ${onAlt ? theme.altAccent : theme.accent}`}>{roman[i] ?? i + 1}</span>
          </div>
          <div className="reveal mx-auto max-w-[320px]"><Milestone item={s} theme={theme} accent={onAlt ? theme.altAccent : theme.accent} edit={edit} /></div>
        </li>
      ))}
    </ol>
  );
}

/** Những tấm thẻ gỗ treo nối nhau bằng hai sợi chỉ, tấm cuối có tua. */
function HangingTags({ items, theme, onAlt, edit }: StoryProps) {
  const cord = `border-l-2 ${theme.timeline.line}`;
  return (
    <ol className="mx-auto max-w-[330px] text-center wrap-break-word">
      {items.map((s) => (
        <li key={s.id} className="group">
          <div aria-hidden="true" className="flex h-9 justify-between px-[22%]"><span className={cord} /><span className={cord} /></div>
          <div className={`rounded-[26px] border-2 px-5 py-5 ${theme.line} ${onAlt ? theme.page : theme.alt}`}>
            <Milestone item={s} theme={theme} accent={onAlt ? theme.accent : theme.altAccent} edit={edit} />
          </div>
          <svg aria-hidden="true" width="30" height="74" viewBox="0 0 30 74" fill="none" className={`mx-auto hidden group-last:block ${onAlt ? theme.altAccent : theme.accent}`}>
            <path d="M15 0V12M15 12L23 20L15 28L7 20ZM15 28V34M9 40V70M13 40V74M17 40V74M21 40V70" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M8 34H22V41H8Z" fill="currentColor" />
          </svg>
        </li>
      ))}
    </ol>
  );
}

/** Tờ giấy gấp nếp mở ra: các nếp liền nhau, mép so le, nếp sáng nếp tối. */
function FoldedPaper({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="text-center wrap-break-word drop-shadow-[0_10px_16px_rgb(0_0_0/0.14)]">
      {items.map((s, i) => (
        <li key={s.id} className={`px-9 py-7 ${i % 2 ? "bg-linear-to-b from-current/12 to-transparent [clip-path:polygon(5%_0,95%_0,100%_100%,0_100%)]" : "[clip-path:polygon(0_0,100%_0,95%_100%,5%_100%)]"} ${onAlt ? theme.page : theme.alt}`}>
          <Mark Marker={Marker} className="mx-auto mb-2" />
          <Milestone item={s} theme={theme} accent={onAlt ? theme.accent : theme.altAccent} edit={edit} />
        </li>
      ))}
    </ol>
  );
}

/** Cành hoa uốn dọc bên phải, mỗi mốc là một bông. */
function FlowerStem({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="wrap-break-word">
      {items.map((s, i) => (
        <li key={s.id} className="group relative pr-[104px] pb-9 last:pb-0">
          <svg aria-hidden="true" viewBox="0 0 88 100" preserveAspectRatio="none" fill="none" className={`absolute inset-y-0 right-0 h-full w-[88px] ${onAlt ? theme.altAccent : theme.accent}`}>
            <path d={i % 2 ? "M44 0C88 30 88 70 44 100" : "M44 0C0 30 0 70 44 100"} stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
          <span aria-hidden="true" className={`absolute top-1/2 -translate-y-1/2 [&_svg]:size-14 ${i % 2 ? "right-0" : "right-[34px]"}`}><Marker /></span>
          <Milestone item={s} theme={theme} accent={onAlt ? theme.altAccent : theme.accent} edit={edit} />
        </li>
      ))}
    </ol>
  );
}

/** Hai sợi tơ bện nhau dọc bên trái, mỗi mốc nằm ở chỗ hai sợi mở ra. */
function SilkBraid({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="wrap-break-word">
      {items.map((s) => (
        <li key={s.id} className="relative flex min-h-36 items-center py-4 pl-[84px]">
          <svg aria-hidden="true" viewBox="0 0 64 100" preserveAspectRatio="none" fill="none" className={`absolute inset-y-0 left-0 h-full w-16 ${onAlt ? theme.altAccent : theme.accent}`}>
            {["M32 0C32 12 4 22 4 50S32 88 32 100", "M32 0C32 12 60 22 60 50S32 88 32 100"].map((d) => <path key={d} d={d} stroke="currentColor" strokeWidth="2.500" vectorEffect="non-scaling-stroke" />)}
          </svg>
          <Mark Marker={Marker} className="absolute top-1/2 left-3.5 -translate-y-1/2" />
          <div className="reveal w-full"><Milestone item={s} theme={theme} accent={onAlt ? theme.altAccent : theme.accent} edit={edit} /></div>
        </li>
      ))}
    </ol>
  );
}

type ScheduleProps = Look & { event: WeddingEvent; /** Thứ tự tạm giữ khi đang chọn giờ */ order?: string[] };

/** Các mốc giờ của một lễ. Lễ không có mốc nào thì không hiện. */
export function EventSchedule({ event, theme, Marker, order, edit }: ScheduleProps) {
  const text = edit ?? plainText;
  const items = sortedSchedule(event.schedule, order).filter((s) => edit || s.title.trim());
  if (items.length === 0) return null;
  const slot = (id: string, field: "time" | "title", value: string): ReactNode =>
    field === "time" ? text({ item: "schedule", eventId: event.id, id, field }, value) : text({ item: "schedule", eventId: event.id, id, field }, value);
  return (
    <div className={`mt-6 ${theme.schedule}`}>
      <h3 className={`text-2xl leading-tight wrap-break-word ${theme.heading} ${theme.accent}`}>{event.name.trim() || "Lễ cưới"}</h3>
      {event.date && <p className="mb-4 text-base">Ngày {shortDate(event.date)}</p>}
      <ol>
        {items.map((s) => (
          <li key={s.id} className="group relative grid grid-cols-[76px_36px_minmax(0,1fr)] items-start gap-x-3 pb-5 last:pb-0">
            <span aria-hidden="true" className={`absolute top-0 bottom-0 left-[105px] border-l-2 group-first:top-4 group-last:bottom-auto group-last:h-4 group-only:hidden ${theme.timeline.line}`} />
            <p className={`pt-1 text-right leading-7 ${s.time ? "text-[22px]" : "text-base"} ${theme.heading}`}>{slot(s.id, "time", s.time)}</p>
            <Mark Marker={Marker} className={`relative ${theme.page}`} />
            <p className="reveal pt-1 leading-7 wrap-break-word">{slot(s.id, "title", s.title)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Ngày của mỗi mốc nằm trong một chiếc vòng vàng, các vòng nối nhau bằng sợi mảnh. Ngày dài thì vòng giãn thành hình thuôn. */
function GoldRings({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="wrap-break-word">
      {items.map((s) => (
        <li key={s.id} className="group relative grid grid-cols-[104px_minmax(0,1fr)] items-start gap-x-5 pb-9 last:pb-0">
          <span aria-hidden="true" className={`absolute top-1 bottom-0 left-[51px] border-l group-last:hidden ${theme.timeline.line}`} />
          <div className={`relative grid min-h-26 place-items-center rounded-[52px] border-[3px] px-2 py-3 text-center text-base leading-snug font-semibold ${theme.timeline.line} ${onAlt ? theme.alt : theme.page}`}>
            <div className="w-full min-w-0">{edit || s.when.trim() ? (edit ?? plainText)({ item: "story", id: s.id, field: "when" }, s.when) : <Mark Marker={Marker} className="mx-auto" />}</div>
          </div>
          <div className="reveal self-center"><Milestone item={s} theme={theme} accent={onAlt ? theme.altAccent : theme.accent} edit={edit} dated={false} /></div>
        </li>
      ))}
    </ol>
  );
}

/** Mốc lệch trái rồi lệch phải, giữa hai mốc là một chiếc lông phượng vắt ngang. */
function GoldPlumes({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="wrap-break-word">
      {items.map((s, i) => (
        <li key={s.id} className={`group ${i % 2 ? "text-right" : ""}`}>
          <div className={`reveal flex w-[88%] items-start gap-3 ${i % 2 ? "ml-auto flex-row-reverse" : ""}`}>
            <Mark Marker={Marker} className="mt-1" />
            <div className="min-w-0 flex-1"><Milestone item={s} theme={theme} accent={onAlt ? theme.altAccent : theme.accent} edit={edit} /></div>
          </div>
          <svg aria-hidden="true" viewBox="0 0 340 70" fill="currentColor" className={`my-3 w-full text-[#C6973F] group-last:hidden ${i % 2 ? "-scale-x-100" : ""}`}>
            <path d="M14 4C40 52 170 76 318 40C190 60 66 46 14 4Z" /><path d="M60 8C96 40 190 56 286 34C196 44 110 34 60 8Z" opacity="0.55" />
          </svg>
        </li>
      ))}
    </ol>
  );
}

/** Viên ngọc lớn dần qua từng mốc, như lớp xà cừ dày lên theo năm tháng. */
function GrowingPearl({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="wrap-break-word">
      {items.map((s, i) => {
        const size = Math.round(items.length > 1 ? 22 + (46 * i) / (items.length - 1) : 68);
        return (
          <li key={s.id} className="relative grid min-h-24 grid-cols-[72px_minmax(0,1fr)] items-center gap-x-4 py-4">
            <span aria-hidden="true" className={`absolute left-9 border-l ${i === 0 ? "top-1/2" : "top-0"} ${i === items.length - 1 ? "bottom-1/2" : "bottom-0"} ${theme.timeline.line}`} />
            <span aria-hidden="true" className="relative mx-auto block [&>svg]:size-full" style={{ width: size, height: size }}><Marker /></span>
            <div className="reveal"><Milestone item={s} theme={theme} accent={onAlt ? theme.altAccent : theme.accent} edit={edit} /></div>
          </li>
        );
      })}
    </ol>
  );
}

/** Mỗi mốc là một lá cờ, hai bên so le; cú đánh vẽ một vòng cung từ cờ này sang cờ kế tiếp. */
function GolfShots({ items, theme, Marker, onAlt, edit }: StoryProps) {
  const accent = onAlt ? theme.altAccent : theme.accent;
  return (
    <ol className="wrap-break-word">
      {items.map((s, i) => {
        const left = i % 2 === 0;
        return (
          <li key={s.id}>
            {i > 0 && (
              <div aria-hidden="true" className={`relative mx-8 my-2 h-16 ${left ? "-scale-x-100" : ""}`}>
                <svg className={`absolute inset-0 size-full ${accent}`} viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M0 58C22 -14 74 -12 97 50" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="1 8" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg>
                <span className={`absolute right-0 -bottom-0.5 size-3.5 rounded-full border-2 bg-white ${theme.timeline.line}`} />
              </div>
            )}
            <div className={`flex items-start gap-3 ${left ? "" : "flex-row-reverse text-right"}`}>
              <span aria-hidden="true" className="size-16 shrink-0 [&>svg]:size-full"><Marker /></span>
              <div className="reveal min-w-0 flex-1"><Milestone item={s} theme={theme} accent={accent} edit={edit} /></div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Thân rồng uốn dọc bên trái, mỗi mốc là một viên ngọc đặt trên lưng rồng. */
function DragonSpine({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="relative flex flex-col gap-9 py-6 wrap-break-word">
      <li aria-hidden="true" className={`absolute inset-y-0 left-0 w-[58px] rounded-full ${theme.timeline.line}`} />
      {items.map((s) => (
        <li key={s.id} className="relative min-h-16 pl-20">
          <span aria-hidden="true" className="absolute top-0.5 left-0.5 size-11 rounded-full shadow-[0_3px_8px_rgb(0_0_0/0.45)] [&>svg]:size-full"><Marker /></span>
          <div className="reveal"><Milestone item={s} theme={theme} accent={onAlt ? theme.altAccent : theme.accent} edit={edit} /></div>
        </li>
      ))}
    </ol>
  );
}

/** Cả câu chuyện nằm trong một khung ngọc cắt giác, giữa hai mốc là nét vàng gắn một viên ngọc. */
function CutGem({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className={`py-2 text-center wrap-break-word ${theme.timeline.line}`}>
      {items.map((s, i) => (
        <li key={s.id}>
          <span aria-hidden="true" className={`flex items-center gap-3 before:h-px before:flex-1 before:bg-linear-to-r before:from-transparent before:to-current after:h-px after:flex-1 after:bg-linear-to-l after:from-transparent after:to-current ${i ? "my-6" : "mb-4"} ${onAlt ? theme.altAccent : theme.accent}`}><Marker /></span>
          <div className="reveal"><Milestone item={s} theme={theme} accent={onAlt ? theme.altAccent : theme.accent} edit={edit} /></div>
        </li>
      ))}
    </ol>
  );
}

/** Mỗi mốc là một đĩa tròn nổi, đĩa sau gối lên đĩa trước và lệch sang bên kia. Chữ dài thì đĩa tự cao thêm. */
function FloatingDiscs({ items, theme, Marker, onAlt, edit }: StoryProps) {
  return (
    <ol className="flex flex-col text-center wrap-break-word">
      {items.map((s, i) => (
        <li key={s.id} className={`relative flex min-h-[292px] w-[292px] max-w-full flex-col items-center justify-center rounded-[146px] border px-9 pt-12 pb-9 shadow-[0_22px_44px_-16px_rgb(0_0_0/0.35)] ${theme.timeline.line} ${onAlt ? theme.page : theme.alt} ${i ? "-mt-6" : ""} ${i % 2 ? "ml-auto" : ""}`}>
          <span aria-hidden="true" className="absolute top-3 left-1/2 -translate-x-1/2"><Marker /></span>
          <div className="reveal max-w-full"><Milestone item={s} theme={theme} accent={onAlt ? theme.accent : theme.altAccent} edit={edit} /></div>
        </li>
      ))}
    </ol>
  );
}
