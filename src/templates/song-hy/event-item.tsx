import { fullDate, shortLunarDate } from "@/lib/dates";
import { eventHosts, type WeddingEvent } from "@/lib/wedding";

const hostStyle: Record<WeddingEvent["host"], string> = {
  bride: "bg-[#FFF1DC] text-[#7E0D14]",
  groom: "bg-[#4D0910] text-[#FFE9C2]",
  both: "bg-[#F6CE73] text-[#4D0910]",
};

export function SongHyEventItem({ event }: { event: WeddingEvent }) {
  return (
    <li className="flex flex-col gap-1.5 border-t border-[#C9565B] pt-6 pb-8 text-[17px] leading-normal">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-yeseva text-[28px] leading-tight text-[#F6CE73]">{event.name}</h3>
        <span className={`rounded px-3 py-1 text-base font-semibold whitespace-nowrap ${hostStyle[event.host]}`}>
          {eventHosts[event.host]}
        </span>
      </div>
      <div className="my-1 flex items-center gap-4">
        <time dateTime={`${event.date}T${event.time}`} className="font-yeseva text-[44px] leading-none">
          {event.time}
        </time>
        <div className="min-w-0 text-base">
          <p className="font-semibold">{fullDate(event.date)}</p>
          <p>{shortLunarDate(event.date)}</p>
        </div>
      </div>
      <p className="font-semibold">{event.venue}</p>
      <p>{event.address}</p>
    </li>
  );
}
