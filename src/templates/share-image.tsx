import { fullDate } from "@/lib/dates";
import { coverNames, type WeddingContent } from "@/lib/wedding-view";
import type { InvitationTemplate } from ".";
import { fitText } from "./fit-text";

export const shareSize = { width: 1200, height: 630 };
const PHOTO_WIDTH = 560;

type Box = { width: number; height: number };

/** Cắt ảnh cho đầy khung, giữ đúng vị trí cặp đôi đã chỉnh cho bìa (như `object-position`). */
export function coverCrop(photo: Box & { focus: number }, frame: Box) {
  const scale = Math.max(frame.width / photo.width, frame.height / photo.height);
  const width = photo.width * scale;
  const height = photo.height * scale;
  return { width, height, left: ((frame.width - width) * photo.focus) / 100, top: ((frame.height - height) * photo.focus) / 100 };
}

/** Ảnh hiện khi gửi link. Chỉ dùng CSS mà `ImageResponse` hiểu: mọi khung là flex, không có class. */
export function ShareImage({ template, content, photo }: { template: InvitationTemplate; content: WeddingContent; photo: string | null }) {
  const { share } = template;
  const names = coverNames(content);
  const crop = photo && content.coverPhoto && coverCrop(content.coverPhoto, { width: PHOTO_WIDTH, height: shareSize.height });
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", background: share.background, color: share.text, fontFamily: "Yeseva" }}>
      {crop && (
        <div style={{ display: "flex", position: "relative", overflow: "hidden", width: PHOTO_WIDTH, height: "100%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- vẽ thành ảnh, không phải trang web */}
          <img src={photo} width={crop.width} height={crop.height} style={{ position: "absolute", left: crop.left, top: crop.top }} />
        </div>
      )}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: crop ? 40 : 60 }}>
        <div style={{ fontSize: crop ? 38 : 44 }}>Thiệp cưới</div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "28px 0 32px", color: share.names, lineHeight: 1.15, fontSize: crop ? fitText(names, 92, 540) : fitText(names, 120, 1000) }}>
          {names.map((n, i) => <div key={i}>{n}</div>)}
        </div>
        <div style={{ fontSize: crop ? 38 : 44 }}>{fullDate(content.date)}</div>
      </div>
    </div>
  );
}
