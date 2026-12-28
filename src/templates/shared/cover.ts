import { coverNames, type WeddingContent } from "@/lib/wedding-view";
import type { EditText } from "./edit-text";

export type CoverProps = {
  content: WeddingContent;
  /** Tải ảnh nền ngay khi bìa nằm ở màn hình đầu; mặc định là đợi đến khi sắp cuộn tới */
  eager?: boolean;
  edit?: EditText;
};

/** Hai tên trên bìa, sửa được khi ở trong trình sửa. */
export const coverNameTexts = (content: WeddingContent, edit?: EditText) =>
  edit
    ? (["groom", "bride"] as const).map((item) => edit({ item, field: "displayName" }, content[item].displayName))
    : coverNames(content);

/** Ngày cưới trên bìa, do mẫu tự trình bày. */
export const coverDateText = (shown: string, edit?: EditText) => (edit ? edit({ item: "weddingDate" }, shown) : shown);
