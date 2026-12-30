import { Button } from "@/components/ui/button";
import type { EditorSection, Issue } from "./issues";

export const sectionTitles: Record<EditorSection, string> = {
  cover: "Ảnh bìa", couple: "Hai bạn", events: "Lễ và tiệc", schedule: "Lịch trình", families: "Gia đình hai bên", invitation: "Lời mời",
  photos: "Album", story: "Chuyện tình yêu", gifts: "Mừng cưới", rsvp: "Xác nhận tham dự", wishes: "Lời chúc", mood: "Nhạc và hiệu ứng",
};
const total = Object.keys(sectionTitles).length;

/** Cho biết còn bao nhiêu phần và dẫn tới phần kế tiếp, để người dùng không phải tự dò cả danh sách. */
export function ProgressCard({ issues, onGoTo }: { issues: Issue[]; onGoTo: (id: EditorSection) => void }) {
  const left = new Set(issues.map((i) => i.section)).size;
  const next = issues[0]?.section;
  return (
    <section aria-label="Tiến độ" className="mt-4 rounded-3xl bg-background p-4">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <p className="font-medium">{left ? `Cần xem ${left} phần` : "Đã xem lại đủ các phần"}</p>
        {next && <Button variant="outline" className="shrink-0" onClick={() => onGoTo(next)}>Sửa {next === "couple" ? "tên và ngày" : sectionTitles[next].toLowerCase()}</Button>}
      </div>
      <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-border">
        <div className="h-full rounded-full bg-success transition-[width] motion-reduce:transition-none" style={{ width: `${((total - left) / total) * 100}%` }} />
      </div>
    </section>
  );
}
