"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isDemoStory } from "@/lib/demo-wedding";
import { MAX_STORY, type WeddingContent } from "@/lib/wedding-view";
import { DemoNotice } from "./demo-notice";
import { TextAreaField, TextField } from "@/components/fields";
import { addItem, moveItem, newId, patchItem, useClearDemo, useRemoveItem } from "./use-content";

export function StoryForm({ content }: { content: WeddingContent }) {
  const removeItem = useRemoveItem();
  const { clearStory } = useClearDemo();
  const { story } = content;
  return (
    <>
      <p className="text-muted-foreground">Kể theo từng mốc: lần đầu gặp, ngày hẹn hò, lời cầu hôn. Mỗi mẫu có một kiểu dòng thời gian riêng.</p>
      {story.some(isDemoStory) && <DemoNotice text="Đây là chuyện mẫu để bạn xem cách trình bày. Hãy sửa thành chuyện của hai bạn, hoặc xoá đi." action="Xoá chuyện mẫu" onClear={clearStory} />}
      {story.length > 0 && (
        <ul className="flex flex-col gap-3">
          {story.map((s, i) => (
            <li key={s.id} className="flex flex-col gap-4 rounded-2xl bg-grouped p-4">
              <TextField label="Thời gian" placeholder="Ví dụ: Mùa thu 2021" value={s.when} onValue={(when) => patchItem("story", s.id, { when })} />
              <TextField label="Tiêu đề" placeholder="Ví dụ: Lần đầu gặp nhau" value={s.title} onValue={(title) => patchItem("story", s.id, { title })} />
              <TextAreaField label="Nội dung" value={s.text} onValue={(text) => patchItem("story", s.id, { text })} />
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => removeItem("story", s, i, "một mốc")}><Trash2 aria-hidden="true" className="size-5" />Xoá mốc này</Button>
                <Button variant="outline" size="icon" className="ml-auto" disabled={i === 0} aria-label={`Đưa mốc ${i + 1} lên trước`} onClick={() => moveItem("story", s.id, -1)}><ArrowUp aria-hidden="true" className="size-5" /></Button>
                <Button variant="outline" size="icon" disabled={i === story.length - 1} aria-label={`Đưa mốc ${i + 1} ra sau`} onClick={() => moveItem("story", s.id, 1)}><ArrowDown aria-hidden="true" className="size-5" /></Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Button variant="outline" className="self-start" disabled={story.length >= MAX_STORY} onClick={() => addItem("story", { id: newId(), when: "", title: "", text: "" })}><Plus aria-hidden="true" className="size-5" />Thêm mốc thời gian</Button>
    </>
  );
}
