"use server";

import { updateTag } from "next/cache";
import { MUSIC_TAG } from "@/lib/supabase/music";
import { currentAdmin } from "./current-admin";
import { applyMusicChange, createMusicUpload, readMusicAdmin, type MusicAdmin } from "./music-repository";
import { musicChangeSchema } from "./music-schema";

export const listMusic = async () => ((await currentAdmin()) ? await readMusicAdmin() : null);

/** Link ký sẵn để trình duyệt tải thẳng file lên kho, vì máy chủ không nhận được file lớn. */
export const startMusicUpload = async () => ((await currentAdmin()) ? await createMusicUpload() : null);

export async function changeMusic(input: unknown): Promise<{ ok: true; music: MusicAdmin } | { ok: false; message: string }> {
  if (!(await currentAdmin())) return { ok: false, message: "Phiên quản trị đã hết. Hãy tải lại trang." };
  const message = await applyMusicChange(musicChangeSchema.parse(input));
  if (message) return { ok: false, message };
  updateTag(MUSIC_TAG);
  return { ok: true, music: await readMusicAdmin() };
}
