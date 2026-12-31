"use client";

import { ArrowDown, ArrowUp, ChevronRight, ExternalLink } from "lucide-react";
import { useRef, useState } from "react";
import { LogoLoader } from "@/components/logo-loader";
import { Badge } from "@/components/ui/badge";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { GroupedList, rowAction } from "@/components/ui/grouped-list";
import { Skeleton } from "@/components/ui/skeleton";
import { SwitchRow } from "@/components/ui/switch";
import { sampleWedding } from "@/lib/sample-wedding";
import { findTemplate } from "@/templates";
import { DEFAULT_TEMPLATE } from "@/templates/catalog";
import { CoverScale } from "@/templates/cover-scale";
import { listTemplates, saveTemplates } from "./actions";
import { AdminData } from "./admin-data";
import { TemplateMusic } from "./template-music";
import { move } from "./template-settings";
import type { TemplateItem } from "./templates-repository";

const INTRO = "Chạm vào mẫu để đổi gói, ẩn hiện, đổi nhạc hoặc thứ tự.";

export function TemplatesPanel() {
  return (
    <AdminData load={listTemplates} input={undefined} loading={<><LogoLoader /><Skeleton className="h-dvh rounded-3xl" /></>}>
      {(items) => <TemplateList initial={items} />}
    </AdminData>
  );
}

function TemplateList({ initial }: { initial: TemplateItem[] }) {
  const [items, setItems] = useState(initial);
  const [message, setMessage] = useState<{ text: string; error?: boolean }>({ text: INTRO });
  const [selected, setSelected] = useState(initial[0]!.id);
  const [open, setOpen] = useState(false);
  const saving = useRef(false);
  const opener = useRef<HTMLButtonElement>(null);

  async function save(next: TemplateItem[]) {
    // Lần lưu trước chưa xong thì bỏ qua, chứ không khoá nút: khoá nút đang chọn làm mất con trỏ bàn phím.
    if (saving.current) return;
    saving.current = true;
    const before = items;
    setItems(next);
    setMessage({ text: "Đang lưu…" });
    const failure = await saveTemplates(next.map(({ id, free, visible }) => ({ id, free, visible }))).then(
      (ok) => (ok ? "" : "Chưa lưu được vì phiên quản trị đã hết. Hãy tải lại trang."),
      () => "Chưa lưu được nên đã trả lại như cũ. Hãy kiểm tra mạng rồi thử lại.",
    );
    saving.current = false;
    if (failure) setItems(before);
    setMessage(failure ? { text: failure, error: true } : { text: "Đã lưu, website đã đổi theo." });
  }

  const index = items.findIndex((t) => t.id === selected);
  const t = items[index]!;
  const patch = (values: Partial<TemplateItem>) => save(items.map((x) => (x.id === t.id ? { ...x, ...values } : x)));
  const fixed = t.id === DEFAULT_TEMPLATE;
  const status = <p role={message.error ? "alert" : "status"} className={message.error ? "font-medium text-destructive" : "text-muted-foreground"}>{message.text}</p>;

  return (
    <>
      <div className="mb-4">{status}</div>
      <GroupedList aria-label="Các mẫu thiệp" className="max-w-3xl">
        {items.map((x) => {
          const { Cover } = findTemplate(x.id);
          return (
            <li key={x.id} aria-label={x.name} className="border-t border-border first:border-t-0">
              <button type="button" aria-haspopup="dialog" className={`${rowAction} text-left`} onClick={(e) => { opener.current = e.currentTarget; setSelected(x.id); setOpen(true); }}>
                <span className="flex items-center gap-3 px-4 py-2">
                  <span aria-hidden="true" className={`shrink-0 overflow-hidden rounded-lg ${x.visible ? "" : "opacity-50"}`}><CoverScale width={36}><Cover content={sampleWedding} /></CoverScale></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{x.name}</span>
                    <span className="block text-sm font-normal text-muted-foreground">{x.free ? "Miễn phí" : "Trả phí"}, {x.weddings.toLocaleString("vi-VN")} thiệp</span>
                  </span>
                  {!x.visible && <Badge variant="warning">Đang ẩn</Badge>}
                  <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-input" />
                </span>
              </button>
            </li>
          );
        })}
      </GroupedList>
      <BottomSheet open={open} onClose={() => setOpen(false)} onClosed={() => opener.current?.focus({ preventScroll: true })} title={t.name}>
        <p>{findTemplate(t.id).description}</p>
        {message.text !== INTRO && status}
        <div className="rounded-3xl bg-background px-5 py-1">
          <SwitchRow checked={t.visible} disabled={fixed} onChange={(e) => patch({ visible: e.target.checked })}>Hiện trong kho mẫu</SwitchRow>
          <div className="border-t border-border"><SwitchRow checked={t.free} disabled={fixed} onChange={(e) => patch({ free: e.target.checked })}>Dùng miễn phí</SwitchRow></div>
          <p className="pb-4 text-sm text-muted-foreground">{fixed ? "Thiệp mới bắt đầu bằng mẫu này, nên mẫu luôn hiện và miễn phí." : "Thiệp đã gửi bằng mẫu này không bị ảnh hưởng."}</p>
        </div>
        <TemplateMusic key={t.id} templateId={t.id} />
        <div className="flex items-center gap-3 rounded-3xl bg-background p-5">
          <p className="mr-auto">Vị trí {index + 1} trên {items.length}</p>
          <Button variant="outline" size="icon" disabled={index === 0} aria-label={`Đưa ${t.name} lên trước`} onClick={() => save(move(items, index, -1))}><ArrowUp aria-hidden="true" className="size-5" /></Button>
          <Button variant="outline" size="icon" disabled={index === items.length - 1} aria-label={`Đưa ${t.name} ra sau`} onClick={() => save(move(items, index, 1))}><ArrowDown aria-hidden="true" className="size-5" /></Button>
        </div>
        <Button asChild variant="outline" size="lg"><a href={`/mau-thiep/${t.id}`} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" className="size-5" />Xem thử mẫu</a></Button>
      </BottomSheet>
    </>
  );
}
