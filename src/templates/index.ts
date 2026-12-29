import type { ComponentType } from "react";
import type { MusicChoice, MusicTrack } from "@/lib/wedding-view";
import { RuouVangCover } from "./ruou-vang/cover";
import { RuouVangMarker } from "./ruou-vang/marker";
import { RuouVangOpening } from "./ruou-vang/opening";
import { ruouVangTheme } from "./ruou-vang/theme";
import type { CoverProps } from "./shared/cover";
import type { CoverEffectStyle } from "./shared/cover-effect";
import type { TemplateTheme } from "./shared/theme";
import { SongHyCover } from "./song-hy/cover";
import { SongHyMarker } from "./song-hy/marker";
import { SongHyOpening } from "./song-hy/opening";
import { songHyTheme } from "./song-hy/theme";
import { VuonSomCover } from "./vuon-som/cover";
import { VuonSomMarker } from "./vuon-som/marker";
import { VuonSomOpening } from "./vuon-som/opening";
import { vuonSomTheme } from "./vuon-som/theme";

export type InvitationTemplate = {
  id: string;
  name: string;
  description: string;
  /** Gói lúc phát hành. Quản trị đổi được, nên nơi cần biết gói phải hỏi danh mục (`catalog.ts`). */
  free: boolean;
  Cover: ComponentType<CoverProps>;
  /** Hình đánh dấu mỗi mốc trên dòng thời gian */
  Marker: ComponentType;
  /** Tranh che thiệp trước khi khách bấm mở */
  OpeningArt: ComponentType;
  theme: TemplateTheme;
  /** Bản nhạc và hiệu ứng hợp với mẫu */
  music: MusicTrack;
  effect: CoverEffectStyle;
  /** Màu ảnh hiện khi gửi link qua Zalo, Messenger */
  share: { background: string; names: string; text: string };
};

export const songHy: InvitationTemplate = {
  id: "song-hy",
  name: "Song Hỷ",
  description: "Đỏ và vàng, áo dài khăn đóng. Hợp với lễ cưới truyền thống.",
  free: true,
  Cover: SongHyCover,
  Marker: SongHyMarker,
  OpeningArt: SongHyOpening,
  theme: songHyTheme,
  music: "tram-nam",
  effect: { kind: "confetti", colors: ["#F6CE73", "#E9B44C", "#FFE9C2"] },
  share: { background: "#A5161D", names: "#F6CE73", text: "#FFE9C2" },
};

export const ruouVang: InvitationTemplate = {
  id: "ruou-vang",
  name: "Rượu Vang",
  description: "Hai chiếc nhẫn trên nền đỏ rượu. Hợp với tiệc tối.",
  free: false,
  Cover: RuouVangCover,
  Marker: RuouVangMarker,
  OpeningArt: RuouVangOpening,
  theme: ruouVangTheme,
  music: "dem-tiec",
  effect: { kind: "glow", colors: ["#F6D9D3", "#E3A79C", "#F6CE73"] },
  share: { background: "#4A0F1F", names: "#FBEDE8", text: "#F6D9D3" },
};

export const vuonSom: InvitationTemplate = {
  id: "vuon-som",
  name: "Vườn Sớm",
  description: "Vòm hoa lá trong nắng sớm. Hợp với tiệc ngoài trời.",
  free: false,
  Cover: VuonSomCover,
  Marker: VuonSomMarker,
  OpeningArt: VuonSomOpening,
  theme: vuonSomTheme,
  music: "nang-som",
  effect: { kind: "petals", colors: ["#F2A08C", "#E8705A", "#7FA36B"] },
  share: { background: "#DDE9CB", names: "#1F3D29", text: "#1F3D29" },
};

export const templates = [songHy, ruouVang, vuonSom];

/** Mẫu không còn tồn tại thì dùng mẫu miễn phí, để thiệp đã lưu vẫn mở được. */
export const findTemplate = (id: string) => templates.find((t) => t.id === id) ?? songHy;

/** Địa chỉ bản nhạc của thiệp, hoặc null khi cặp đôi tắt nhạc. */
export const musicSrc = (template: InvitationTemplate, choice: MusicChoice) =>
  choice === "off" ? null : `/nhac/${choice === "auto" ? template.music : choice}.mp3`;
