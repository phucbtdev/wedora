import type { WeddingContent } from "@/lib/wedding-view";
import type { TemplateTheme } from "@/templates/shared/theme";
import { WishBoard, type WishTarget } from "./wish-board";
import type { PublicWish } from "./limits";

type Props = { content: WeddingContent; theme: TemplateTheme; wishes?: PublicWish[]; more?: boolean; /** Bỏ trống khi xem thử */ target?: WishTarget };

/** Trả về null khi cặp đôi ẩn phần này, để mẫu bỏ hẳn. Gọi như hàm thường, không dùng dạng thẻ. */
export function WishSection({ content, theme, wishes = [], more = false, target }: Props) {
  if (content.hidden.includes("wishes")) return null;
  return <WishBoard first={wishes} more={more} target={target} buttonClass={theme.submit ?? theme.alt} lineClass={theme.line} nameClass={`${theme.heading} ${theme.accent}`} />;
}
