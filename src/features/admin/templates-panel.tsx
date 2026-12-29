"use client";

import { ArrowDown, ArrowUp, ExternalLink } from "lucide-react";
import { useRef, useState } from "react";
import { LogoLoader } from "@/components/logo-loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SwitchRow } from "@/components/ui/switch";
import { sampleWedding } from "@/lib/sample-wedding";
import { findTemplate } from "@/templates";
import { DEFAULT_TEMPLATE } from "@/templates/catalog";
import { CoverScale } from "@/templates/cover-scale";
import { listTemplates, saveTemplates } from "./actions";
import { AdminData } from "./admin-data";
import { move } from "./template-settings";
import type { TemplateItem } from "./templates-repository";

export function TemplatesPanel() {
  return (
    <AdminData load={listTemplates} input={undefined} loading={<div className="flex flex-col gap-4"><LogoLoader />{[0, 1, 2].map((i) => <Skeleton key={i} className="h-56 rounded-3xl" />)}</div>}>
      {(items) => <TemplateList initial={items} />}
    </AdminData>
  );
}

function TemplateList({ initial }: { initial: TemplateItem[] }) {
  const [items, setItems] = useState(initial);
  const [message, setMessage] = useState<{ text: string; error?: boolean }>({ text: "Thay đổi được lưu ngay và áp dụng cho cả website." });
  const saving = useRef(false);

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
  const patch = (id: string, values: Partial<TemplateItem>) => save(items.map((t) => (t.id === id ? { ...t, ...values } : t)));

  return (
    <>
      <p role={message.error ? "alert" : "status"} className={`mb-4 ${message.error ? "font-medium text-destructive" : "text-muted-foreground"}`}>{message.text}</p>
      <ol aria-label="Các mẫu thiệp" className="grid gap-4 xl:grid-cols-2">
        {items.map((t, i) => {
          const { Cover, description } = findTemplate(t.id);
          const fixed = t.id === DEFAULT_TEMPLATE;
          return (
            <li key={t.id} aria-label={t.name} className={`rounded-3xl bg-background p-4 sm:p-5 ${t.visible ? "" : "text-muted-foreground"}`}>
              <div className="flex gap-4">
                <div aria-hidden="true" className={`shrink-0 self-start overflow-hidden rounded-2xl ${t.visible ? "" : "opacity-50"}`}><CoverScale width={92}><Cover content={sampleWedding} /></CoverScale></div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-semibold">{t.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{description}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge variant={t.visible ? "success" : "warning"}>{t.visible ? "Đang hiện" : "Đang ẩn"}</Badge>
                    <Badge>{t.weddings.toLocaleString("vi-VN")} thiệp đang dùng</Badge>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <SwitchRow checked={t.visible} disabled={fixed} onChange={(e) => patch(t.id, { visible: e.target.checked })}>Hiện trong kho mẫu</SwitchRow>
                <div className="border-t border-border"><SwitchRow checked={t.free} disabled={fixed} onChange={(e) => patch(t.id, { free: e.target.checked })}>Dùng miễn phí</SwitchRow></div>
              </div>
              {fixed && <p className="text-sm text-muted-foreground">Thiệp mới bắt đầu bằng mẫu này, nên mẫu luôn hiện và miễn phí.</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button variant="outline" disabled={i === 0} aria-label={`Đưa ${t.name} lên trước`} onClick={() => save(move(items, i, -1))}><ArrowUp aria-hidden="true" className="size-5" /></Button>
                <Button variant="outline" disabled={i === items.length - 1} aria-label={`Đưa ${t.name} ra sau`} onClick={() => save(move(items, i, 1))}><ArrowDown aria-hidden="true" className="size-5" /></Button>
                <Button asChild variant="outline"><a href={`/mau-thiep/${t.id}`} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" className="size-5" />Xem thử</a></Button>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-5 text-sm text-muted-foreground">Ẩn mẫu hay đổi sang trả phí không ảnh hưởng thiệp đã gửi: thiệp vẫn mở và cặp đôi vẫn cập nhật được. Mẫu đang ẩn vẫn xem thử được bằng link. Thêm mẫu mới hoặc sửa hình, phông của mẫu thì phải làm trong code.</p>
    </>
  );
}
