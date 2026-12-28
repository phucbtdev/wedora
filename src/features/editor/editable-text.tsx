"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { WeddingContent } from "@/lib/wedding-view";
import type { DateTarget, EditText } from "@/templates/shared/edit-text";
import { DateSlot } from "./date-slot";
import { applyText, textSpec, type TextSpec } from "./text-target";
import { patchItem, patchScheduleItem, setContent } from "./use-content";

const slotStyle = "inline-block max-w-full min-w-8 rounded-xs outline-1 outline-offset-3 outline-current/45 outline-dashed wrap-break-word hover:outline-current focus:outline-2 focus:outline-current focus:outline-solid";

type Props = TextSpec & { value: string; onValue: (value: string) => void };

// innerText đọc được cả chỗ xuống dòng; trình duyệt thêm một dấu xuống dòng thừa ở cuối để con trỏ có chỗ đứng.
const read = (el: HTMLElement, multiline: boolean) =>
  multiline ? el.innerText.replace(/\r/g, "").replace(/\n$/, "") : (el.textContent ?? "").replace(/\s/g, " ");

/**
 * Chữ sửa được ngay trên thiệp. Khi con trỏ đang ở trong ô thì chỉ đọc ra, không ghi ngược vào:
 * bộ gõ tiếng Việt (Telex, VNI) sẽ mất dấu hoặc nhảy con trỏ nếu chữ bị thay giữa chừng.
 */
export function EditableText({ value, onValue, label, placeholder, maxLength, multiline = false }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  // Giữ nguyên chữ ban đầu để React không tự ghi lại ô này; những lần sau do effect bên dưới lo.
  const [initial] = useState(value);

  useLayoutEffect(() => {
    const el = ref.current;
    if (el && el !== document.activeElement && el.textContent !== value) el.textContent = value;
  }, [value]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Trình duyệt cũ không hiểu "plaintext-only".
    if (!el.isContentEditable) el.contentEditable = "true";
    // Dùng sự kiện gốc vì onBeforeInput của React không cho biết loại thao tác.
    const beforeInput = (e: InputEvent) => {
      const newLine = e.inputType === "insertParagraph" || e.inputType === "insertLineBreak";
      if (newLine && !multiline) {
        e.preventDefault();
        el.blur();
      } else if (e.inputType.startsWith("format") || e.inputType === "insertFromDrop") {
        e.preventDefault();
      } else if ((newLine || e.inputType === "insertText") && !e.isComposing) {
        const selected = window.getSelection()?.toString().length ?? 0;
        if (read(el, multiline).length - selected >= maxLength) e.preventDefault();
      }
    };
    el.addEventListener("beforeinput", beforeInput);
    return () => el.removeEventListener("beforeinput", beforeInput);
  }, [multiline, maxLength]);

  return (
    <span
      ref={ref}
      role="textbox"
      tabIndex={0}
      aria-label={`${label} (trên thiệp)`}
      aria-multiline={multiline}
      aria-placeholder={placeholder}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      enterKeyHint={multiline ? "enter" : "done"}
      data-placeholder={placeholder}
      data-empty={value === "" || undefined}
      className={`${slotStyle} cursor-text data-empty:before:pointer-events-none data-empty:before:opacity-80 data-empty:before:content-[attr(data-placeholder)] ${multiline ? "min-w-full whitespace-pre-wrap" : ""}`}
      onInput={(e) => onValue(read(e.currentTarget, multiline).slice(0, maxLength))}
      onPaste={(e) => {
        e.preventDefault();
        const text = e.clipboardData.getData("text/plain");
        const selected = window.getSelection()?.toString().length ?? 0;
        const room = Math.max(0, maxLength - read(e.currentTarget, multiline).length + selected);
        // execCommand giữ được Hoàn tác (Ctrl+Z) của trình duyệt.
        document.execCommand("insertText", false, (multiline ? text.replace(/\r\n?/g, "\n") : text.replace(/\s+/g, " ").trim()).slice(0, room));
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") e.currentTarget.blur();
      }}
      onBlur={(e) => {
        // Bỏ phần vượt giới hạn và thẻ trống trình duyệt để lại, cho khớp với nội dung đã lưu.
        if (e.currentTarget.textContent !== value || value === "") e.currentTarget.textContent = value;
      }}
    >
      {initial}
    </span>
  );
}

type OnActive = (active: boolean) => void;

const isDate = (target: Parameters<EditText>[0]): target is DateTarget =>
  target.item === "weddingDate" || ((target.item === "events" || target.item === "schedule") && (target.field === "date" || target.field === "time"));

function dateSlot(content: WeddingContent, onActive: OnActive, target: DateTarget, shown: string) {
  if (target.item === "weddingDate") {
    return <DateSlot type="date" label="Đổi ngày cưới trên bìa" value={content.date} shown={shown} className={slotStyle} onActive={onActive} onValue={(date) => setContent((c) => ({ ...c, date }))} />;
  }
  if (target.item === "schedule") {
    const item = content.events.find((e) => e.id === target.eventId)?.schedule.find((s) => s.id === target.id);
    if (!item) return shown;
    return <DateSlot type="time" label={`Đổi giờ ${item.title || "mốc chưa có nội dung"}`} value={item.time} shown={shown} className={slotStyle} onActive={onActive} onValue={(time) => patchScheduleItem(target.eventId, item.id, { time })} />;
  }
  const { id, field } = target;
  const event = content.events.find((e) => e.id === id);
  if (!event) return shown;
  const label = `Đổi ${field === "date" ? "ngày" : "giờ"} ${event.name || "lễ chưa có tên"}`;
  return <DateSlot type={field} label={label} value={event[field]} shown={shown} className={slotStyle} onActive={onActive} onValue={(value) => patchItem("events", id, { [field]: value })} />;
}

/** Truyền cho mẫu thiệp để chữ, ngày và giờ trên bản xem trước sửa được. */
export const createEdit = (content: WeddingContent, onActive: OnActive): EditText =>
  function edit(target, value) {
    if (isDate(target)) return dateSlot(content, onActive, target, value);
    return <EditableText {...textSpec(target)} value={value} onValue={(next) => setContent((c) => applyText(c, target, next))} />;
  };
