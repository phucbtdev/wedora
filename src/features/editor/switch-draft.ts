import { loadPublished } from "@/features/publish/actions";
import { coverNames } from "@/lib/wedding-view";
import { newDraft, type Draft } from "./draft";
import { currentDraft, readStashed, ready, replaceDraft, stashedKeys } from "./draft-store";

// Trình sửa chỉ mở một bản nháp mỗi lúc. Chuyển sang thiệp khác thì bản đang dở được cất lại trên máy, không bao giờ bị ghi đè.
const NEW = "moi:";
const weddingKey = (id: string) => `thiep:${id}`;

/** Chỗ cất bản đang mở; null khi không có gì để mất, vì khách đang thấy đúng bản đó hoặc chưa sửa gì. */
const stashKeyOf = (d: Draft) => (!d.changed ? null : d.published ? weddingKey(d.published.weddingId) : `${NEW}${crypto.randomUUID()}`);
const isNew = (d: Draft) => d.changed && !d.published;

export type LocalDraft = { key: string; couple: string };
const CURRENT = "dang-mo";
const describe = (key: string, d: Draft): LocalDraft => ({ key, couple: coverNames(d.content).join(" & ") });

/** Các bản nháp chưa từng xuất bản, kể cả bản đang mở. */
export async function listNewDrafts(): Promise<LocalDraft[]> {
  await ready();
  const current = currentDraft();
  const list = isNew(current) ? [describe(CURRENT, current)] : [];
  for (const key of await stashedKeys()) {
    const draft = key.startsWith(NEW) && (await readStashed(key));
    if (draft) list.push(describe(key, draft));
  }
  return list;
}

/** Các hàm mở dưới đây trả về lời báo lỗi, hoặc chuỗi rỗng khi đã mở xong. */
export async function startNewDraft() {
  await ready();
  await replaceDraft(newDraft(), { stashKey: stashKeyOf(currentDraft()) });
  return "";
}

export async function openNewDraft(key: string) {
  await ready();
  if (key === CURRENT) return "";
  const draft = await readStashed(key);
  if (!draft) return "Không mở được bản nháp này. Hãy tải lại trang rồi thử lại.";
  await replaceDraft(draft, { stashKey: stashKeyOf(currentDraft()), from: key });
  return "";
}

export async function openPublishedDraft(weddingId: string) {
  await ready();
  const current = currentDraft();
  // Có thay đổi chưa đưa lên thì giữ nguyên; nếu máy khác đã cập nhật thiệp, hộp xuất bản sẽ hỏi dùng bản nào.
  if (current.published?.weddingId === weddingId && current.changed) return "";
  const stashed = await readStashed(weddingKey(weddingId));
  if (stashed) {
    await replaceDraft(stashed, { stashKey: stashKeyOf(current), from: weddingKey(weddingId) });
    return "";
  }
  const result = await loadPublished(weddingId);
  if (!result.ok) return result.message;
  const { templateId, content, revision } = result;
  await replaceDraft({ templateId, content, published: { weddingId, revision }, changed: false }, { stashKey: stashKeyOf(current) });
  return "";
}

/** Bỏ mọi phần sửa dở của thiệp vừa bị xoá, để không còn bản nháp trỏ tới ảnh và đường link đã mất. */
export async function forgetWedding(weddingId: string) {
  await ready();
  const current = currentDraft();
  const mine = current.published?.weddingId === weddingId;
  await replaceDraft(mine ? newDraft() : current, { stashKey: null, from: weddingKey(weddingId) });
}
