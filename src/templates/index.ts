import type { ComponentType } from "react";
import { HollywoodCover } from "./hollywood/cover";
import { HollywoodMarker } from "./hollywood/marker";
import { HollywoodOrnament } from "./hollywood/ornament";
import { HollywoodOpening } from "./hollywood/opening";
import { hollywoodTheme } from "./hollywood/theme";
import { LasVegasCover } from "./las-vegas/cover";
import { LasVegasMarker } from "./las-vegas/marker";
import { LasVegasOrnament } from "./las-vegas/ornament";
import { LasVegasOpening } from "./las-vegas/opening";
import { lasVegasTheme } from "./las-vegas/theme";
import { MiamiCover } from "./miami/cover";
import { MiamiMarker } from "./miami/marker";
import { MiamiOrnament } from "./miami/ornament";
import { MiamiOpening } from "./miami/opening";
import { miamiTheme } from "./miami/theme";
import { NgocTraiCover } from "./ngoc-trai/cover";
import { NgocTraiMarker } from "./ngoc-trai/marker";
import { NgocTraiOrnament } from "./ngoc-trai/ornament";
import { NgocTraiOpening } from "./ngoc-trai/opening";
import { ngocTraiTheme } from "./ngoc-trai/theme";
import { CamTuCauCover } from "./cam-tu-cau/cover";
import { CamTuCauMarker } from "./cam-tu-cau/marker";
import { CamTuCauOrnament } from "./cam-tu-cau/ornament";
import { CamTuCauOpening } from "./cam-tu-cau/opening";
import { camTuCauTheme } from "./cam-tu-cau/theme";
import { AnhDaoCover } from "./anh-dao/cover";
import { AnhDaoMarker } from "./anh-dao/marker";
import { AnhDaoOrnament } from "./anh-dao/ornament";
import { AnhDaoOpening } from "./anh-dao/opening";
import { anhDaoTheme } from "./anh-dao/theme";
import { CungDienCover } from "./cung-dien/cover";
import { CungDienMarker } from "./cung-dien/marker";
import { CungDienOrnament } from "./cung-dien/ornament";
import { CungDienOpening } from "./cung-dien/opening";
import { cungDienTheme } from "./cung-dien/theme";
import { KinhMauCover } from "./kinh-mau/cover";
import { KinhMauMarker } from "./kinh-mau/marker";
import { KinhMauOrnament } from "./kinh-mau/ornament";
import { KinhMauOpening } from "./kinh-mau/opening";
import { kinhMauTheme } from "./kinh-mau/theme";
import { DemParisCover } from "./dem-paris/cover";
import { DemParisMarker } from "./dem-paris/marker";
import { DemParisOrnament } from "./dem-paris/ornament";
import { DemParisOpening } from "./dem-paris/opening";
import { demParisTheme } from "./dem-paris/theme";
import { RuouVangCover } from "./ruou-vang/cover";
import { RuouVangMarker } from "./ruou-vang/marker";
import { RuouVangOrnament } from "./ruou-vang/ornament";
import { RuouVangOpening } from "./ruou-vang/opening";
import { ruouVangTheme } from "./ruou-vang/theme";
import { GachBongCover } from "./gach-bong/cover";
import { GachBongMarker } from "./gach-bong/marker";
import { GachBongOrnament } from "./gach-bong/ornament";
import { GachBongOpening } from "./gach-bong/opening";
import { gachBongTheme } from "./gach-bong/theme";
import { GiayTrangCover } from "./giay-trang/cover";
import { GiayTrangMarker } from "./giay-trang/marker";
import { GiayTrangOrnament } from "./giay-trang/ornament";
import { GiayTrangOpening } from "./giay-trang/opening";
import { giayTrangTheme } from "./giay-trang/theme";
import type { CoverProps } from "./shared/cover";
import type { CoverEffectStyle } from "./shared/cover-effect";
import type { TemplateStyle } from "./styles";
import type { TemplateTheme } from "./shared/theme";
import { SongBienCover } from "./song-bien/cover";
import { SongBienMarker } from "./song-bien/marker";
import { SongBienOrnament } from "./song-bien/ornament";
import { SongBienOpening } from "./song-bien/opening";
import { songBienTheme } from "./song-bien/theme";
import { SongHyCover } from "./song-hy/cover";
import { SongHyMarker } from "./song-hy/marker";
import { SongHyOrnament } from "./song-hy/ornament";
import { SongHyOpening } from "./song-hy/opening";
import { songHyTheme } from "./song-hy/theme";
import { VuonSomCover } from "./vuon-som/cover";
import { VuonSomMarker } from "./vuon-som/marker";
import { VuonSomOrnament } from "./vuon-som/ornament";
import { VuonSomOpening } from "./vuon-som/opening";
import { vuonSomTheme } from "./vuon-som/theme";

export type InvitationTemplate = {
  id: string;
  name: string;
  description: string;
  style: TemplateStyle;
  /** Gói lúc phát hành. Quản trị đổi được, nên nơi cần biết gói phải hỏi danh mục (`catalog.ts`). */
  free: boolean;
  Cover: ComponentType<CoverProps>;
  /** Hình đánh dấu mỗi mốc trên dòng thời gian */
  Marker: ComponentType;
  /** Hình nhỏ trên mỗi tiêu đề, vẽ bằng màu chữ của tiêu đề */
  Ornament: ComponentType;
  /** Tranh che thiệp trước khi khách bấm mở */
  OpeningArt: ComponentType;
  theme: TemplateTheme;
  /** Mã bản nhạc hợp với mẫu, dùng khi quản trị chưa chọn bản khác. Nơi phát nhạc phải hỏi kho nhạc (`lib/music.ts`). */
  music: string;
  effect: CoverEffectStyle;
  /** Màu ảnh hiện khi gửi link qua Zalo, Messenger */
  share: { background: string; names: string; text: string };
};

export const songHy: InvitationTemplate = {
  id: "song-hy",
  name: "Song Hỷ",
  description: "Đỏ và vàng, áo dài khăn đóng. Hợp với lễ cưới truyền thống.",
  style: "traditional",
  free: true,
  Cover: SongHyCover,
  Marker: SongHyMarker,
  Ornament: SongHyOrnament,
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
  style: "elegant",
  free: false,
  Cover: RuouVangCover,
  Marker: RuouVangMarker,
  Ornament: RuouVangOrnament,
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
  style: "gentle",
  free: false,
  Cover: VuonSomCover,
  Marker: VuonSomMarker,
  Ornament: VuonSomOrnament,
  OpeningArt: VuonSomOpening,
  theme: vuonSomTheme,
  music: "nang-som",
  effect: { kind: "butterflies", colors: ["#F2A08C", "#F9C95C", "#8FB98A"] },
  share: { background: "#DDE9CB", names: "#1F3D29", text: "#1F3D29" },
};

export const gachBong: InvitationTemplate = {
  id: "gach-bong",
  name: "Gạch Bông",
  description: "Tường gạch bông rực rỡ và giàn hoa giấy kiểu Đông Dương. Hợp với tiệc ở nhà cổ, nhà vườn.",
  style: "traditional",
  free: false,
  Cover: GachBongCover,
  Marker: GachBongMarker,
  Ornament: GachBongOrnament,
  OpeningArt: GachBongOpening,
  theme: gachBongTheme,
  music: "tram-nam",
  effect: { kind: "flowers", colors: ["#C2356B", "#E0688F", "#D9A441"] },
  share: { background: "#1F5350", names: "#F0C566", text: "#FAF0DC" },
};

export const songBien: InvitationTemplate = {
  id: "song-bien",
  name: "Sóng Biển",
  description: "Thuyền buồm trong nắng chiều và những lớp sóng cắt giấy. Hợp với cưới bên biển.",
  style: "gentle",
  free: false,
  Cover: SongBienCover,
  Marker: SongBienMarker,
  Ornament: SongBienOrnament,
  OpeningArt: SongBienOpening,
  theme: songBienTheme,
  music: "nang-som",
  effect: { kind: "bubbles", colors: ["#FFFFFF", "#E9F7F4", "#FFE3A3"] },
  share: { background: "#0E4A5A", names: "#FFC7A8", text: "#E9F7F4" },
};

export const giayTrang: InvitationTemplate = {
  id: "giay-trang",
  name: "Giấy Trắng",
  description: "Ngày cưới thật lớn và bó hoa nét mực, bày như bìa tạp chí. Hợp với tiệc nhỏ, hiện đại.",
  style: "gentle",
  free: false,
  Cover: GiayTrangCover,
  Marker: GiayTrangMarker,
  Ornament: GiayTrangOrnament,
  OpeningArt: GiayTrangOpening,
  theme: giayTrangTheme,
  music: "dem-tiec",
  effect: { kind: "leaves", colors: ["#C96F4A", "#DDA58B", "#9A9187"] },
  share: { background: "#FAF7F2", names: "#A84E2C", text: "#2B2826" },
};

export const cungDien: InvitationTemplate = {
  id: "cung-dien",
  name: "Cung Điện",
  description: "Gương mạ vàng, đèn chùm pha lê và rèm nhung xanh hoàng gia. Hợp với tiệc ở sảnh lớn, khách sạn.",
  style: "elegant",
  free: false,
  Cover: CungDienCover,
  Marker: CungDienMarker,
  Ornament: CungDienOrnament,
  OpeningArt: CungDienOpening,
  theme: cungDienTheme,
  music: "nang-som",
  effect: { kind: "feathers", colors: ["#FFFFFF", "#F6E6B4", "#F3CDC8"] },
  share: { background: "#233F6B", names: "#F0D998", text: "#FBF6EA" },
};

export const kinhMau: InvitationTemplate = {
  id: "kinh-mau",
  name: "Kính Màu",
  description: "Cửa sổ hoa hồng ghép từ hàng trăm ô kính, như nhà thờ cổ châu Âu. Hợp với lễ cưới trang trọng.",
  style: "elegant",
  free: false,
  Cover: KinhMauCover,
  Marker: KinhMauMarker,
  Ornament: KinhMauOrnament,
  OpeningArt: KinhMauOpening,
  theme: kinhMauTheme,
  music: "dem-tiec",
  effect: { kind: "glass", colors: ["#D9365B", "#F2B441", "#3B78CF", "#2FAE88", "#A866CC"] },
  share: { background: "#14143A", names: "#F7C767", text: "#F8EFD8" },
};

export const demParis: InvitationTemplate = {
  id: "dem-paris",
  name: "Đêm Paris",
  description: "Tháp Eiffel mạ vàng và pháo hoa, theo phong cách art deco thập niên 1920. Hợp với tiệc tối sang trọng.",
  style: "elegant",
  free: false,
  Cover: DemParisCover,
  Marker: DemParisMarker,
  Ornament: DemParisOrnament,
  OpeningArt: DemParisOpening,
  theme: demParisTheme,
  music: "dem-tiec",
  effect: { kind: "fireworks", colors: ["#E6C67F", "#F3E7CC", "#C99A45"] },
  share: { background: "#14130F", names: "#E6C67F", text: "#F3E7CC" },
};

export const hollywood: InvitationTemplate = {
  id: "hollywood",
  name: "Hollywood",
  description: "Màn nhung, bảng đèn rạp hát và thảm đỏ như đêm công chiếu phim. Hợp với tiệc lớn, có sân khấu.",
  style: "vibrant",
  free: false,
  Cover: HollywoodCover,
  Marker: HollywoodMarker,
  Ornament: HollywoodOrnament,
  OpeningArt: HollywoodOpening,
  theme: hollywoodTheme,
  music: "dem-tiec",
  effect: { kind: "stars", colors: ["#E2AE45", "#FFD98A", "#C9952F"] },
  share: { background: "#8E0E22", names: "#FFE2A0", text: "#FFF6E4" },
};

export const lasVegas: InvitationTemplate = {
  id: "las-vegas",
  name: "Las Vegas",
  description: "Trái tim neon rực sáng trên đại lộ về đêm. Hợp với tiệc tối sôi động.",
  style: "vibrant",
  free: false,
  Cover: LasVegasCover,
  Marker: LasVegasMarker,
  Ornament: LasVegasOrnament,
  OpeningArt: LasVegasOpening,
  theme: lasVegasTheme,
  music: "dem-tiec",
  effect: { kind: "suits", colors: ["#FF4FA8", "#4FE8FF", "#FFD84F"] },
  share: { background: "#1C0B3A", names: "#FF8AC6", text: "#8FF3FF" },
};

export const miami: InvitationTemplate = {
  id: "miami",
  name: "Miami",
  description: "Đôi hồng hạc, mái hiên sọc và lá cọ trong tông hồng phấn, bạc hà. Hợp với tiệc hồ bơi, khu nghỉ dưỡng.",
  style: "vibrant",
  free: false,
  Cover: MiamiCover,
  Marker: MiamiMarker,
  Ornament: MiamiOrnament,
  OpeningArt: MiamiOpening,
  theme: miamiTheme,
  music: "nang-som",
  effect: { kind: "balloons", colors: ["#E8457E", "#FF8FA3", "#FFC04D"] },
  share: { background: "#FFDDE4", names: "#B01E5C", text: "#4A1532" },
};

const ngocTrai: InvitationTemplate = {
  id: "ngoc-trai",
  name: "Ngọc Trai",
  description: "Hoa mẫu đơn xếp bằng giấy trắng nhiều lớp, chuỗi ngọc trai và nét vàng mảnh. Hợp với tiệc trắng tối giản mà vẫn sang.",
  style: "elegant",
  free: false,
  Cover: NgocTraiCover,
  Marker: NgocTraiMarker,
  Ornament: NgocTraiOrnament,
  OpeningArt: NgocTraiOpening,
  theme: ngocTraiTheme,
  music: "tram-nam",
  effect: { kind: "petals", colors: ["#FFFFFF", "#FBF6EE", "#EAD9B0"] },
  share: { background: "#FFFFFF", names: "#7A5B1E", text: "#33302C" },
};

const camTuCau: InvitationTemplate = {
  id: "cam-tu-cau",
  name: "Cẩm Tú Cầu",
  description: "Những khối cẩm tú cầu xanh phấn, nơ lụa satin và viền ren trắng. Hợp với tiệc sân vườn, tiệc trà sang nhẹ.",
  style: "elegant",
  free: false,
  Cover: CamTuCauCover,
  Marker: CamTuCauMarker,
  Ornament: CamTuCauOrnament,
  OpeningArt: CamTuCauOpening,
  theme: camTuCauTheme,
  music: "nang-som",
  effect: { kind: "florets", colors: ["#8DB6E4", "#C3CAF3", "#A9D8DC", "#FFFFFF"] },
  share: { background: "#D3E5F7", names: "#2F5687", text: "#24385C" },
};

const anhDao: InvitationTemplate = {
  id: "anh-dao",
  name: "Anh Đào",
  description: "Vầng trăng tròn trên hồ, núi sương, cầu cong và cành anh đào hồng phấn. Hợp với tiệc mùa xuân lãng mạn.",
  style: "elegant",
  free: false,
  Cover: AnhDaoCover,
  Marker: AnhDaoMarker,
  Ornament: AnhDaoOrnament,
  OpeningArt: AnhDaoOpening,
  theme: anhDaoTheme,
  music: "tram-nam",
  effect: { kind: "sakura", colors: ["#F9B9C8", "#FFFFFF", "#F09FB5"] },
  share: { background: "#FBDDE3", names: "#8E3152", text: "#4A2733" },
};

export const templates = [songHy, ruouVang, vuonSom, gachBong, songBien, giayTrang, cungDien, kinhMau, demParis, hollywood, lasVegas, miami, ngocTrai, camTuCau, anhDao];

/** Mẫu không còn tồn tại thì dùng mẫu miễn phí, để thiệp đã lưu vẫn mở được. */
export const findTemplate = (id: string) => templates.find((t) => t.id === id) ?? songHy;
