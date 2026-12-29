import "server-only";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { defaultLibrary, isBundled, type MusicLibrary } from "@/lib/music";
import { createAdminClient } from "./admin";
import { isSupabaseConfigured } from "./config";

export const MUSIC_TAG = "nhac";
export const MUSIC_BUCKET = "music";
export const musicFile = (id: string) => `${id}.mp3`;

export const musicRows = z.array(z.object({ id: z.string(), name: z.string(), note: z.string(), source: z.string(), is_visible: z.boolean() }));
const pairs = z.array(z.object({ template_id: z.string(), track_id: z.string() }));

export async function readMusic(): Promise<MusicLibrary & { sources: Record<string, string> }> {
  const db = createAdminClient();
  const [tracks, templates] = await Promise.all([
    db.from("music_tracks").select("id, name, note, source, is_visible").order("created_at").order("id"),
    db.from("template_music").select("template_id, track_id"),
  ]);
  const error = tracks.error ?? templates.error;
  if (error) throw new Error(`Đọc kho nhạc: ${error.message}`);
  const rows = musicRows.parse(tracks.data);
  return {
    tracks: rows.map(({ id, name, note, is_visible }) => ({ id, name, note, visible: is_visible, src: isBundled(id) ? `/nhac/${musicFile(id)}` : db.storage.from(MUSIC_BUCKET).getPublicUrl(musicFile(id)).data.publicUrl })),
    byTemplate: Object.fromEntries(pairs.parse(templates.data).map((p) => [p.template_id, p.track_id])),
    sources: Object.fromEntries(rows.map((r) => [r.id, r.source])),
  };
}

// Quản trị lưu thì xoá bản nhớ này. Nguồn nhạc là ghi chú nội bộ nên không đưa ra ngoài.
const cachedMusic = unstable_cache(async (): Promise<MusicLibrary> => {
  const { tracks, byTemplate } = await readMusic();
  return { tracks, byTemplate };
}, [MUSIC_TAG], { tags: [MUSIC_TAG], revalidate: 3600 });

/** Kho nhạc để hiển thị. Cơ sở dữ liệu hỏng thì dùng các bản có sẵn trong code. */
export async function getMusic(): Promise<MusicLibrary> {
  if (!isSupabaseConfigured()) return defaultLibrary;
  try {
    return await cachedMusic();
  } catch (e) {
    console.error("Không đọc được kho nhạc, dùng mặc định", e);
    return defaultLibrary;
  }
}
