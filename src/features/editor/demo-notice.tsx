import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Nhắc phần này còn nội dung mẫu, kèm cách bỏ nhanh. */
export const DemoNotice = ({ text, action, onClear }: { text: string; action: string; onClear: () => void }) => (
  <div className="flex flex-col items-start gap-3 rounded-2xl bg-warning/10 p-4">
    <p>{text}</p>
    <Button variant="outline" onClick={onClear}><Trash2 aria-hidden="true" className="size-5" />{action}</Button>
  </div>
);
