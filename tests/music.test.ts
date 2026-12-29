import { expect, test } from "vitest";
import { musicChangeSchema } from "@/features/admin/music-schema";
import { bundledTracks, defaultLibrary, trackOf, type MusicLibrary } from "@/lib/music";
import { songHy, templates } from "@/templates";

const added = { id: "5b0f7d1c-1111-4111-8111-111111111111", name: "Mới", note: "", src: "https://x/moi.mp3", visible: false };
const library: MusicLibrary = { tracks: [...bundledTracks, added], byTemplate: { "song-hy": added.id } };

test("nhạc theo lựa chọn của cặp đôi, rồi của quản trị, rồi của mẫu; bản không còn thì không im lặng", () => {
  expect(trackOf(defaultLibrary, songHy, "auto")?.id).toBe("tram-nam");
  expect(trackOf(library, songHy, "auto")?.id).toBe(added.id);
  expect(trackOf(library, songHy, "dem-tiec")?.id).toBe("dem-tiec");
  expect(trackOf(library, songHy, "da-xoa")?.id).toBe(added.id);
  expect(trackOf(library, songHy, "off")).toBeNull();
  for (const t of templates) expect(bundledTracks.some((b) => b.id === t.music)).toBe(true);
});

test("thêm nhạc phải có tên, nguồn và mã ngẫu nhiên", () => {
  const add = { change: "add", id: added.id, name: "Mới", note: "", source: "Tự soạn" };
  expect(musicChangeSchema.safeParse(add).success).toBe(true);
  for (const bad of [{ name: " " }, { source: "" }, { id: "../anh" }, { id: "auto" }]) expect(musicChangeSchema.safeParse({ ...add, ...bad }).success).toBe(false);
  expect(musicChangeSchema.safeParse({ change: "assign", id: added.id, templateId: "la" }).success).toBe(false);
});
