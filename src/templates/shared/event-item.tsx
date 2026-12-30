import { fullDate, shortLunarDate } from "@/lib/dates";
import { calendarFile, directionsUrl } from "@/lib/event-links";
import { eventHosts, type WeddingEvent } from "@/lib/wedding-view";
import { plainText, type EditText } from "./edit-text";
import type { TemplateTheme } from "./theme";

const action = "inline-flex min-h-12 flex-1 items-center justify-center border border-current px-3 text-base whitespace-nowrap";

type Props = {
  event: WeddingEvent;
  theme: TemplateTheme;
  /** Có tên cặp đôi thì hiện nút chỉ đường và thêm vào lịch */
  couple?: string;
  showHost?: boolean;
  edit?: EditText;
};

export function EventItem({ event, theme, couple, showHost = true, edit }: Props) {
  const text = edit ?? plainText;
  const slot = (field: "name" | "venue" | "address" | "time") => text({ item: "events", id: event.id, field }, event[field]);
  const directions = couple ? directionsUrl(event) : null;
  const calendar = couple ? calendarFile(event, couple) : null;
  return (
    <li className={`reveal text-[17px] leading-normal ${theme.events.card}`}>
      <div className={theme.events.head}>
        {showHost && <span className={`w-fit rounded-full px-3 py-1 text-base font-semibold whitespace-nowrap ${theme.badge[event.host]}`}>{eventHosts[event.host]}</span>}
        <h3 className={`min-w-0 leading-tight wrap-break-word ${theme.heading} ${theme.events.name}`}>{slot("name")}</h3>
      </div>
      <div className={theme.events.when}>
        {(event.time || edit) && <span className={`leading-none ${event.time ? theme.events.time : "text-base"} ${theme.heading}`}>{slot("time")}</span>}
        <div className="min-w-0 text-base">
          <p className="font-semibold">{text({ item: "events", id: event.id, field: "date" }, fullDate(event.date))}</p>
          <p>{shortLunarDate(event.date)}</p>
        </div>
      </div>
      <div className={`min-w-0 ${theme.events.place}`}>
        <p className="font-semibold wrap-break-word">{slot("venue")}</p>
        <p className="wrap-break-word">{slot("address")}</p>
        {(directions || calendar) && (
          <div className="mt-4 flex flex-wrap gap-2.5">
            {directions && <a className={`${action} ${theme.button}`} href={directions} target="_blank" rel="noreferrer">Chỉ đường</a>}
            {calendar && <a className={`${action} ${theme.button}`} href={`data:text/calendar;charset=utf-8,${encodeURIComponent(calendar)}`} download="lich-cuoi.ics">Thêm vào lịch</a>}
          </div>
        )}
      </div>
    </li>
  );
}
