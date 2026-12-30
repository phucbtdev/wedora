"use client";

import { Plus, Sparkles, Trash2 } from "lucide-react";
import { useContext } from "react";
import { Button } from "@/components/ui/button";
import { fullDate } from "@/lib/dates";
import { isDemoSchedule } from "@/lib/demo-wedding";
import { MAX_SCHEDULE, sortedEvents, type ScheduleItem, type WeddingContent, type WeddingEvent } from "@/lib/wedding-view";
import { DemoNotice } from "./demo-notice";
import { TextField } from "@/components/fields";
import { suggestSchedule } from "./suggest-schedule";
import { newId, patchScheduleItem, setSchedule, UndoContext, useClearDemo } from "./use-content";

/** Các mốc giờ của từng lễ. Giữ thứ tự đã thêm, vì xếp lại lúc đang chọn giờ sẽ làm ô nhảy chỗ. */
export function ScheduleForm({ content }: { content: WeddingContent }) {
  const { clearSchedule } = useClearDemo();
  if (content.events.length === 0) return <p className="text-muted-foreground">Hãy thêm một lễ ở phần Lễ và tiệc trước.</p>;
  return (
    <>
      <p className="text-muted-foreground">Cho khách biết mấy giờ có việc gì, để đến đúng lúc. Trên thiệp, các mốc tự xếp theo giờ.</p>
      {content.events.some(isDemoSchedule) && <DemoNotice text="Đây là lịch trình mẫu. Hãy sửa theo giờ của gia đình bạn, hoặc xoá đi." action="Xoá lịch trình mẫu" onClear={clearSchedule} />}
      <ul className="flex flex-col gap-3">
        {sortedEvents(content.events).map((e) => <li key={e.id} className="rounded-2xl bg-grouped p-4"><EventScheduleEditor event={e} /></li>)}
      </ul>
    </>
  );
}

function EventScheduleEditor({ event }: { event: WeddingEvent }) {
  const offerUndo = useContext(UndoContext);
  const { id, schedule } = event;
  const name = event.name || "Lễ chưa có tên";

  function remove(item: ScheduleItem, index: number) {
    setSchedule(id, (items) => items.filter((x) => x.id !== item.id));
    offerUndo({ label: "Đã xoá một mốc giờ.", restore: () => setSchedule(id, (items) => items.toSpliced(index, 0, item)) });
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="font-semibold wrap-break-word">{name}</h3>
        <p className="text-sm text-muted-foreground">{[event.time, fullDate(event.date)].filter(Boolean).join(" · ")}</p>
      </div>
      {schedule.length > 0 && (
        <ul aria-label={`Lịch trình ${name}`} className="flex flex-col gap-5">
          {schedule.map((s, i) => (
            <li key={s.id} className="flex flex-col gap-3 border-b border-border pb-5">
              <div className="flex items-end gap-2">
                <TextField className="flex-1" label="Giờ" type="time" value={s.time} onValue={(time) => patchScheduleItem(id, s.id, { time })} />
                <Button variant="outline" size="icon" aria-label={`Xoá mốc ${s.title || i + 1}`} onClick={() => remove(s, i)}><Trash2 aria-hidden="true" className="size-5" /></Button>
              </div>
              <TextField label="Việc diễn ra" placeholder="Ví dụ: Đón khách" value={s.title} onValue={(title) => patchScheduleItem(id, s.id, { title })} />
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">
        {schedule.length < MAX_SCHEDULE
          ? <Button variant="outline" onClick={() => setSchedule(id, (items) => [...items, { id: newId(), time: "", title: "" }])}><Plus aria-hidden="true" className="size-5" />Thêm mốc giờ</Button>
          : <p className="text-sm text-muted-foreground">Mỗi lễ có tối đa {MAX_SCHEDULE} mốc giờ.</p>}
        {schedule.length === 0 && <Button variant="outline" onClick={() => setSchedule(id, () => suggestSchedule(event.time).map((s) => ({ id: newId(), ...s })))}><Sparkles aria-hidden="true" className="size-5" />Dùng gợi ý</Button>}
      </div>
    </div>
  );
}
