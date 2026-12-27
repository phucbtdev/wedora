import type { ComponentType } from "react";
import type { WeddingContent } from "@/lib/wedding";
import { RuouVangCover } from "./ruou-vang/cover";
import { SongHyCover } from "./song-hy/cover";
import { VuonSomCover } from "./vuon-som/cover";

export type InvitationTemplate = {
  id: string;
  name: string;
  description: string;
  free: boolean;
  Cover: ComponentType<{ content: WeddingContent }>;
};

export const songHy: InvitationTemplate = {
  id: "song-hy",
  name: "Song Hỷ",
  description: "Đỏ và vàng, áo dài khăn đóng. Hợp với lễ cưới truyền thống.",
  free: true,
  Cover: SongHyCover,
};

export const ruouVang: InvitationTemplate = {
  id: "ruou-vang",
  name: "Rượu Vang",
  description: "Hai chiếc nhẫn trên nền đỏ rượu. Hợp với tiệc tối.",
  free: false,
  Cover: RuouVangCover,
};

export const vuonSom: InvitationTemplate = {
  id: "vuon-som",
  name: "Vườn Sớm",
  description: "Vòm hoa lá trong nắng sớm. Hợp với tiệc ngoài trời.",
  free: false,
  Cover: VuonSomCover,
};

export const templates = [songHy, ruouVang, vuonSom];
