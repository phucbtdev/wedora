import { MessageCircle } from "lucide-react";
import { zaloLink } from "@/lib/site";

const kinds = {
  /** Nổi ở góc dưới bên phải. */
  floating: "fixed right-4 bottom-[calc(16px+env(safe-area-inset-bottom))] z-20 h-12 min-w-12 glass glass-thick md:right-6 md:bottom-6 md:px-5",
  /** Nổi phía trên thanh tab của khu quản lý. */
  aboveTabs: "fixed right-4 bottom-[calc(96px+env(safe-area-inset-bottom))] z-20 h-12 min-w-12 glass glass-thick md:right-6 md:bottom-6 md:px-5",
  /** Nằm trong đầu trang. Trình sửa dùng kiểu này vì góc dưới đã có nút nhạc của thiệp. */
  inline: "size-11 glass-control",
};

/** Mở khung chat Zalo của Wedora ở tab mới, để việc đang làm dở vẫn còn nguyên. Chưa có số Zalo thì không hiện. */
export function HelpButton({ kind = "floating" }: { kind?: keyof typeof kinds }) {
  if (!zaloLink) return null;
  return (
    <a href={zaloLink} target="_blank" rel="noopener noreferrer" aria-label="Hỗ trợ qua Zalo" title="Hỗ trợ qua Zalo" className={`flex shrink-0 items-center justify-center gap-2 rounded-full font-medium text-foreground ${kinds[kind]}`}>
      <MessageCircle aria-hidden="true" className="size-5.5 text-primary" />
      {kind !== "inline" && <span className="max-md:hidden">Hỗ trợ</span>}
    </a>
  );
}
