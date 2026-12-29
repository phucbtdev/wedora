import "server-only";
import { isBundled, templateTrack } from "@/lib/music";
import { createAdminClient } from "@/lib/supabase/admin";
import { MUSIC_BUCKET, musicFile, readMusic } from "@/lib/supabase/music";
import { templates } from "@/templates";
import type { MusicChange } from "./music-schema";

// Mọi hàm ở đây bỏ qua Row Level Security: chỉ gọi sau khi đã kiểm tra quyền quản trị.

const fail = (what: string, error: { message: string } | null) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};
const files = () => createAdminClient().storage.from(MUSIC_BUCKET);

/** Số thiệp đã xuất bản tự chọn bản này. Thiệp để "Theo mẫu" không tính, vì đi theo mẫu. */
async function countChosen(id: string) {
  const { count, error } = await createAdminClient().from("weddings").select("id", { count: "exact", head: true }).gt("revision", 0).eq("content->>music", id);
  fail("Đếm thiệp theo nhạc", error);
  return count ?? 0;
}

export async function readMusicAdmin() {
  const library = await readMusic();
  const byTemplate = templates.map((t) => ({ id: t.id, name: t.name, trackId: templateTrack(library, t).id }));
  const tracks = await Promise.all(
    library.tracks.map(async (t) => ({
      ...t,
      source: library.sources[t.id] ?? "",
      bundled: isBundled(t.id),
      weddings: await countChosen(t.id),
      templates: byTemplate.filter((x) => x.trackId === t.id).map((x) => x.name),
    })),
  );
  return { tracks, templates: byTemplate };
}
export type MusicAdmin = Awaited<ReturnType<typeof readMusicAdmin>>;
export type TrackItem = MusicAdmin["tracks"][number];

export async function createMusicUpload() {
  const id = crypto.randomUUID();
  const { data, error } = await files().createSignedUploadUrl(musicFile(id));
  fail("Tạo link tải nhạc", error);
  return { id, url: data!.signedUrl };
}

/** Trả về lý do không làm được, hoặc chuỗi rỗng khi đã xong. */
export async function applyMusicChange(input: MusicChange): Promise<string> {
  const tracks = () => createAdminClient().from("music_tracks");
  const gone = "Bản nhạc này không còn nữa. Hãy tải lại trang.";
  switch (input.change) {
    case "add": {
      const { id, name, note, source } = input;
      const { data: found, error: missing } = await files().exists(musicFile(id));
      if (missing || !found) return "File nhạc chưa tải lên xong. Hãy thử lại.";
      const { error } = await tracks().insert({ id, name, note, source });
      fail("Thêm bản nhạc", error);
      return "";
    }
    case "edit":
    case "show": {
      const values = input.change === "show" ? { is_visible: input.visible } : { name: input.name, note: input.note, source: input.source };
      const { data, error } = await tracks().update(values).eq("id", input.id).select("id");
      fail("Sửa bản nhạc", error);
      return data!.length > 0 ? "" : gone;
    }
    case "assign": {
      const { error } = await createAdminClient().from("template_music").upsert({ template_id: input.templateId, track_id: input.id });
      if (error?.code === "23503") return gone;
      fail("Đổi nhạc của mẫu", error);
      return "";
    }
    case "remove": {
      if (isBundled(input.id)) return "Bản này có sẵn trong Wedora nên không xoá được. Bạn có thể ẩn đi.";
      if ((await countChosen(input.id)) > 0) return "Đang có thiệp dùng bản này nên không xoá được. Bạn có thể ẩn đi để thiệp mới không chọn nữa.";
      const { error } = await tracks().delete().eq("id", input.id);
      if (error?.code === "23503") return "Bản này đang là nhạc của một mẫu. Hãy chọn bản khác cho mẫu đó trước.";
      fail("Xoá bản nhạc", error);
      const removed = await files().remove([musicFile(input.id)]);
      // Bản nhạc đã rời kho rồi; file còn sót chỉ tốn chỗ.
      if (removed.error) console.error("Không xoá được file nhạc", removed.error.message);
      return "";
    }
  }
}
