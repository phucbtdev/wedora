// Không dùng Zod ở đây, vì trang thiệp và trang xem thử cũng tải phần này.

export type Track = { id: string; name: string; note: string; src: string; /** Có trong danh sách để cặp đôi chọn */ visible: boolean };
export type MusicLibrary = { tracks: Track[]; /** Mã mẫu → mã bản nhạc do quản trị chọn */ byTemplate: Record<string, string> };

/** Có sẵn trong code: file ở `public/nhac`, soạn bằng `scripts/compose-music.py`. */
export const bundledTracks: Track[] = [
  { id: "tram-nam", name: "Trăm năm", note: "Đàn gảy và sáo, âm hưởng Á Đông" },
  { id: "dem-tiec", name: "Đêm tiệc", note: "Piano chậm, ấm" },
  { id: "nang-som", name: "Nắng sớm", note: "Guitar và chuông, tươi sáng" },
].map((t) => ({ ...t, src: `/nhac/${t.id}.mp3`, visible: true }));

export const isBundled = (id: string) => bundledTracks.some((t) => t.id === id);
export const defaultLibrary: MusicLibrary = { tracks: bundledTracks, byTemplate: {} };

type HasMusic = { id: string; music: string };
export const templateTrack = ({ tracks, byTemplate }: MusicLibrary, template: HasMusic): Track =>
  tracks.find((t) => t.id === byTemplate[template.id]) ?? tracks.find((t) => t.id === template.music) ?? bundledTracks.find((t) => t.id === template.music) ?? bundledTracks[0]!;

/** Bản nhạc của thiệp, hoặc null khi cặp đôi tắt nhạc. Bản đã chọn không còn thì dùng nhạc của mẫu, chứ không im lặng. */
export const trackOf = (library: MusicLibrary, template: HasMusic, choice: string): Track | null =>
  choice === "off" ? null : (library.tracks.find((t) => t.id === choice) ?? templateTrack(library, template));
