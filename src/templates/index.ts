import type { ComponentType } from "react";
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
import { ThienNgaCover } from "./thien-nga/cover";
import { ThienNgaMarker } from "./thien-nga/marker";
import { ThienNgaOrnament } from "./thien-nga/ornament";
import { ThienNgaOpening } from "./thien-nga/opening";
import { thienNgaTheme } from "./thien-nga/theme";
import { TrauCauCover } from "./trau-cau/cover";
import { TrauCauMarker } from "./trau-cau/marker";
import { TrauCauOrnament } from "./trau-cau/ornament";
import { TrauCauOpening } from "./trau-cau/opening";
import { trauCauTheme } from "./trau-cau/theme";
import { TuDangCover } from "./tu-dang/cover";
import { TuDangMarker } from "./tu-dang/marker";
import { TuDangOrnament } from "./tu-dang/ornament";
import { TuDangOpening } from "./tu-dang/opening";
import { tuDangTheme } from "./tu-dang/theme";
import { PhuongHoangCover } from "./phuong-hoang/cover";
import { PhuongHoangMarker } from "./phuong-hoang/marker";
import { PhuongHoangOrnament } from "./phuong-hoang/ornament";
import { PhuongHoangOpening } from "./phuong-hoang/opening";
import { phuongHoangTheme } from "./phuong-hoang/theme";
import { HoDiepCover } from "./ho-diep/cover";
import { HoDiepMarker } from "./ho-diep/marker";
import { HoDiepOrnament } from "./ho-diep/ornament";
import { HoDiepOpening } from "./ho-diep/opening";
import { hoDiepTheme } from "./ho-diep/theme";
import { MinhChauCover } from "./minh-chau/cover";
import { MinhChauMarker } from "./minh-chau/marker";
import { MinhChauOrnament } from "./minh-chau/ornament";
import { MinhChauOpening } from "./minh-chau/opening";
import { minhChauTheme } from "./minh-chau/theme";
import { DoiXanhCover } from "./doi-xanh/cover";
import { DoiXanhMarker } from "./doi-xanh/marker";
import { DoiXanhOrnament } from "./doi-xanh/ornament";
import { DoiXanhOpening } from "./doi-xanh/opening";
import { doiXanhTheme } from "./doi-xanh/theme";
import { LongPhungCover } from "./long-phung/cover";
import { LongPhungMarker } from "./long-phung/marker";
import { LongPhungOrnament } from "./long-phung/ornament";
import { LongPhungOpening } from "./long-phung/opening";
import { longPhungTheme } from "./long-phung/theme";
import { LucBaoCover } from "./luc-bao/cover";
import { LucBaoMarker } from "./luc-bao/marker";
import { LucBaoOrnament } from "./luc-bao/ornament";
import { LucBaoOpening } from "./luc-bao/opening";
import { lucBaoTheme } from "./luc-bao/theme";
import { BachKimCover } from "./bach-kim/cover";
import { BachKimMarker } from "./bach-kim/marker";
import { BachKimOrnament } from "./bach-kim/ornament";
import { BachKimOpening } from "./bach-kim/opening";
import { bachKimTheme } from "./bach-kim/theme";
import { PhungVuCover } from "./phung-vu/cover";
import { PhungVuMarker } from "./phung-vu/marker";
import { PhungVuOrnament } from "./phung-vu/ornament";
import { PhungVuOpening } from "./phung-vu/opening";
import { phungVuTheme } from "./phung-vu/theme";
import { MocLanCover } from "./moc-lan/cover";
import { MocLanMarker } from "./moc-lan/marker";
import { MocLanOrnament } from "./moc-lan/ornament";
import { MocLanOpening } from "./moc-lan/opening";
import { mocLanTheme } from "./moc-lan/theme";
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

const thienNga: InvitationTemplate = {
  id: "thien-nga",
  name: "Thiên Nga",
  description: "Thiếp trắng viền vàng với gia huy đôi thiên nga, khắc chữ cái đầu tên hai bạn. Hợp với tiệc trang trọng.",
  style: "elegant",
  free: false,
  Cover: ThienNgaCover,
  Marker: ThienNgaMarker,
  Ornament: ThienNgaOrnament,
  OpeningArt: ThienNgaOpening,
  theme: thienNgaTheme,
  music: "tram-nam",
  effect: { kind: "foil", colors: ["#D9B65F", "#C6A052", "#E9CF8C"] },
  share: { background: "#F7F8FA", names: "#1D2B53", text: "#1D2B53" },
};

const trauCau: InvitationTemplate = {
  id: "trau-cau",
  name: "Trầu Cau",
  description: "Buồng cau, lá trầu trước mặt trống đồng thếp vàng, trên nền giấy dó. Hợp với lễ ăn hỏi, lễ cưới theo nếp Việt.",
  style: "traditional",
  free: false,
  Cover: TrauCauCover,
  Marker: TrauCauMarker,
  Ornament: TrauCauOrnament,
  OpeningArt: TrauCauOpening,
  theme: trauCauTheme,
  music: "tram-nam",
  effect: { kind: "birds", colors: ["#C39A4A", "#D9B565", "#B8862F"] },
  share: { background: "#FBF5E8", names: "#A8281C", text: "#3A1A14" },
};

const tuDang: InvitationTemplate = {
  id: "tu-dang",
  name: "Tử Đằng",
  description: "Xích đu dây vàng dưới giàn tử đằng rủ, tím phấn và trắng. Hợp với tiệc sân vườn, tiệc buổi chiều.",
  style: "elegant",
  free: false,
  Cover: TuDangCover,
  Marker: TuDangMarker,
  Ornament: TuDangOrnament,
  OpeningArt: TuDangOpening,
  theme: tuDangTheme,
  music: "dem-tiec",
  effect: { kind: "seeds", colors: ["#B79BE3", "#C9B3EA", "#A587D6"] },
  share: { background: "#EDE3FA", names: "#5B3790", text: "#43296E" },
};

const hoDiep: InvitationTemplate = {
  id: "ho-diep",
  name: "Hồ Điệp",
  description: "Cẩm thạch trắng gắn vàng và cành lan hồ điệp, chữ thanh đậm như bìa tạp chí. Hợp với tiệc khách sạn.",
  style: "elegant",
  free: false,
  Cover: HoDiepCover,
  Marker: HoDiepMarker,
  Ornament: HoDiepOrnament,
  OpeningArt: HoDiepOpening,
  theme: hoDiepTheme,
  music: "dem-tiec",
  effect: { kind: "crystals", colors: ["#C9A24E", "#BFC7CF", "#D9C08A"] },
  share: { background: "#F7F6F4", names: "#2A2723", text: "#6E5119" },
};

const phuongHoang: InvitationTemplate = {
  id: "phuong-hoang",
  name: "Phượng Hoàng",
  description: "Đôi phượng thếp vàng chầu chữ hỷ trên gấm đỏ đô, hoa mẫu đơn. Hợp với lễ cưới truyền thống sang trọng.",
  style: "traditional",
  free: false,
  Cover: PhuongHoangCover,
  Marker: PhuongHoangMarker,
  Ornament: PhuongHoangOrnament,
  OpeningArt: PhuongHoangOpening,
  theme: phuongHoangTheme,
  music: "tram-nam",
  effect: { kind: "sparkles", colors: ["#D9AE5C", "#F0D08A", "#C6973F"] },
  share: { background: "#5C0C1A", names: "#F5D994", text: "#FBF1DD" },
};

const mocLan: InvitationTemplate = {
  id: "moc-lan",
  name: "Mộc Lan",
  description: "Một đoá mộc lan trắng tựa vòng vàng trên lụa champagne. Ít chi tiết, sang và sáng.",
  style: "elegant",
  free: false,
  Cover: MocLanCover,
  Marker: MocLanMarker,
  Ornament: MocLanOrnament,
  OpeningArt: MocLanOpening,
  theme: mocLanTheme,
  music: "dem-tiec",
  effect: { kind: "rings", colors: ["#C39A4A", "#D9BC7C", "#B58A3B"] },
  share: { background: "#EFE5D2", names: "#2E2620", text: "#6B4D17" },
};

const phungVu: InvitationTemplate = {
  id: "phung-vu",
  name: "Phụng Vũ",
  description: "Một con phượng thếp vàng, dải đuôi dài uốn lượn trên nhung đỏ mận. Ít nét mà uy nghi.",
  style: "traditional",
  free: false,
  Cover: PhungVuCover,
  Marker: PhungVuMarker,
  Ornament: PhungVuOrnament,
  OpeningArt: PhungVuOpening,
  theme: phungVuTheme,
  music: "tram-nam",
  effect: { kind: "swirls", colors: ["#F0D08A", "#D2A351", "#C6973F"] },
  share: { background: "#4A0813", names: "#F3D693", text: "#F7EFE4" },
};

const minhChau: InvitationTemplate = {
  id: "minh-chau",
  name: "Minh Châu",
  description: "Một vỏ sò trắng ánh xà cừ ôm viên ngọc lớn, viền vàng hồng. Tối giản, tinh khôi và rất sang.",
  style: "elegant",
  free: false,
  Cover: MinhChauCover,
  Marker: MinhChauMarker,
  Ornament: MinhChauOrnament,
  OpeningArt: MinhChauOpening,
  theme: minhChauTheme,
  music: "dem-tiec",
  effect: { kind: "pearls", colors: ["#D9C3BF", "#CDB6B4", "#E0CCC6"] },
  share: { background: "#EFE4E0", names: "#33292A", text: "#7C4432" },
};

const doiXanh: InvitationTemplate = {
  id: "doi-xanh",
  name: "Đồi Xanh",
  description: "Sân golf pastel trong nắng sớm, cờ hồng phấn trên đồi cỏ sọc. Thanh lịch, thoáng và sang.",
  style: "elegant",
  free: false,
  Cover: DoiXanhCover,
  Marker: DoiXanhMarker,
  Ornament: DoiXanhOrnament,
  OpeningArt: DoiXanhOpening,
  theme: doiXanhTheme,
  music: "nang-som",
  effect: { kind: "clovers", colors: ["#9DC29C", "#B9D3B6", "#F0BBB0"] },
  share: { background: "#DCEADB", names: "#26402F", text: "#7E3A30" },
};

const longPhung: InvitationTemplate = {
  id: "long-phung",
  name: "Long Phụng",
  description: "Rồng phượng pháp lam Huế ôm vầng nhật song hỷ, men lam men ngọc viền vàng trên sơn son. Rực rỡ, tỉ mỉ từng vảy rồng.",
  style: "traditional",
  free: false,
  Cover: LongPhungCover,
  Marker: LongPhungMarker,
  Ornament: LongPhungOrnament,
  OpeningArt: LongPhungOpening,
  theme: longPhungTheme,
  music: "tram-nam",
  effect: { kind: "lanterns", colors: ["#F2A33C", "#E8743B", "#F6C25E"] },
  share: { background: "#6A0A17", names: "#F8DF9C", text: "#FFF1D6" },
};

const lucBao: InvitationTemplate = {
  id: "luc-bao",
  name: "Lục Bảo",
  description: "Lan hồ điệp trắng trên đá malachite xanh lục bảo vân vàng, khung cắt giác như mặt ngọc. Sang trọng, hợp với tiệc tối ở khách sạn.",
  style: "elegant",
  free: false,
  Cover: LucBaoCover,
  Marker: LucBaoMarker,
  Ornament: LucBaoOrnament,
  OpeningArt: LucBaoOpening,
  theme: lucBaoTheme,
  music: "dem-tiec",
  effect: { kind: "orchids", colors: ["#FFFFFF", "#F4F7EA", "#EAF0DC"] },
  share: { background: "#04211A", names: "#F6E2A8", text: "#FBF7EC" },
};

const bachKim: InvitationTemplate = {
  id: "bach-kim",
  name: "Bạch Kim",
  description: "Những lớp trắng uốn lượn như kiến trúc hiện đại, hoa rum và vòng bạch kim, chữ mảnh in hoa. Tối giản mà nổi bật.",
  style: "elegant",
  free: false,
  Cover: BachKimCover,
  Marker: BachKimMarker,
  Ornament: BachKimOrnament,
  OpeningArt: BachKimOpening,
  theme: bachKimTheme,
  music: "nang-som",
  effect: { kind: "arcs", colors: ["#AEB7C1", "#C4CBD3", "#CDBB97"] },
  share: { background: "#EDF0F4", names: "#1D2228", text: "#3A424C" },
};

export const templates = [songHy, ruouVang, vuonSom, songBien, giayTrang, cungDien, demParis, ngocTrai, camTuCau, anhDao, thienNga, trauCau, tuDang, hoDiep, phuongHoang, mocLan, phungVu, minhChau, doiXanh, longPhung, lucBao, bachKim];

/** Mẫu không còn tồn tại thì dùng mẫu miễn phí, để thiệp đã lưu vẫn mở được. */
export const findTemplate = (id: string) => templates.find((t) => t.id === id) ?? songHy;
