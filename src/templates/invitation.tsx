import type { ReactNode } from "react";
import { coverNames, type WeddingContent } from "@/lib/wedding-view";
import type { AlbumEdit, EditText } from "./shared/edit-text";
import { InvitationBody } from "./shared/invitation-body";
import { CoverEffect } from "./shared/cover-effect";
import { Opening } from "./shared/opening";
import { MusicButton } from "./shared/music-button";
import type { InvitationTemplate } from ".";

/**
 * Toàn bộ một tấm thiệp: bìa và phần nội dung.
 * `edit` chỉ có trong trình sửa, để bấm vào chữ là sửa được.
 * `coverAction` là nút đổi ảnh bìa, `album` là các nút sửa album; cũng chỉ có trong trình sửa.
 * `opening` bật màn mở thiệp, ở những nơi xem thiệp như khách.
 * `guest` là tên khách của link riêng. `nameScope` là mã đám cưới, có ở link chung để khách tự ghi tên; chỉ dùng khi cặp đôi bật `askName`.
 * `rsvp`, `wishes` và `report` (nút báo cáo, chỉ có ở trang của khách) do nơi dùng đưa vào, vì mẫu chỉ hiển thị chứ không gửi dữ liệu.
 */
export function Invitation({ template, content, music, guest, nameScope, rsvp, wishes, edit, eventOrder, album, coverAction, opening, report, credit }: { template: InvitationTemplate; content: WeddingContent; /** Địa chỉ bản nhạc, null khi không có nhạc */ music: string | null; guest?: string; nameScope?: string; rsvp?: ReactNode; wishes?: ReactNode; edit?: EditText; /** Thứ tự lễ tạm giữ trong lúc trình sửa đang mở bộ chọn ngày. */ eventOrder?: string[]; album?: AlbumEdit; coverAction?: ReactNode; opening?: boolean; report?: ReactNode; /** Hiện dòng "Tạo bằng Wedora"; gói trả phí tắt được */ credit?: boolean }) {
  const askScope = content.askName ? nameScope : undefined;
  const { Cover, Marker, Ornament, OpeningArt, theme, effect } = template;
  return (
    // Không làm chữ trượt khi đang sửa. Dùng overflow-clip vì overflow-hidden làm hỏng nút nhạc dính và hiệu ứng theo cuộn.
    <article data-reveal={content.effects && !edit ? theme.reveal : undefined} aria-label={`Thiệp cưới ${coverNames(content).join(" và ")}`} className={`w-full overflow-clip ${theme.page}`}>
      {opening && content.effects && content.opening && (
        // Phải đứng đầu, vì màn này che và khoá mọi phần nằm sau nó.
        <Opening key={template.id} names={coverNames(content)} guest={guest} nameScope={askScope} theme={theme} hasMusic={music !== null}><OpeningArt /></Opening>
      )}
      {content.effects && <CoverEffect {...effect} />}
      <div className="relative">
        <Cover content={content} eager edit={edit} />
        {coverAction}
      </div>
      <InvitationBody content={content} theme={theme} Marker={Marker} Ornament={Ornament} guest={guest} nameScope={askScope} rsvp={rsvp} wishes={wishes} edit={edit} eventOrder={eventOrder} album={album} report={report} credit={credit} />
      {music && (
        // Trình sửa đặt `--bottom-bar` để nút nhạc không nằm sau thanh tab.
        <div className="sticky bottom-[var(--bottom-bar,0px)] z-10 flex h-0 items-end justify-end pr-4">
          <MusicButton key={music} src={music} className={`-translate-y-4 rounded-full border border-current font-semibold shadow-lg ${theme.alt}`} />
        </div>
      )}
    </article>
  );
}
