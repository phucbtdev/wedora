import type { ComponentType } from "react";
import type { WeddingContent } from "@/lib/wedding";
import { RuouVangCover } from "./ruou-vang/cover";
import { ruouVangTheme } from "./ruou-vang/theme";
import type { TemplateTheme } from "./shared/theme";
import { SongHyCover } from "./song-hy/cover";
import { songHyTheme } from "./song-hy/theme";
import { VuonSomCover } from "./vuon-som/cover";
import { vuonSomTheme } from "./vuon-som/theme";

export type InvitationTemplate = {
  id: string;
  name: string;
  description: string;
  free: boolean;
  Cover: ComponentType<{ content: WeddingContent }>;
  theme: TemplateTheme;
};

export const songHy: InvitationTemplate = {
  id: "song-hy",
  name: "Song Hỷ",
  description: "Đỏ và vàng, áo dài khăn đóng. Hợp với lễ cưới truyền thống.",
  free: true,
  Cover: SongHyCover,
  theme: songHyTheme,
};

export const ruouVang: InvitationTemplate = {
  id: "ruou-vang",
  name: "Rượu Vang",
  description: "Hai chiếc nhẫn trên nền đỏ rượu. Hợp với tiệc tối.",
  free: false,
  Cover: RuouVangCover,
  theme: ruouVangTheme,
};

export const vuonSom: InvitationTemplate = {
  id: "vuon-som",
  name: "Vườn Sớm",
  description: "Vòm hoa lá trong nắng sớm. Hợp với tiệc ngoài trời.",
  free: false,
  Cover: VuonSomCover,
  theme: vuonSomTheme,
};

export const templates = [songHy, ruouVang, vuonSom];

/** Mẫu không còn tồn tại thì dùng mẫu miễn phí, để thiệp đã lưu vẫn mở được. */
export const findTemplate = (id: string) => templates.find((t) => t.id === id) ?? songHy;
