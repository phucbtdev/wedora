import { z } from "zod";
import { withDemo } from "@/lib/demo-wedding";
import { isSampleName, sampleWedding } from "@/lib/sample-wedding";
import { weddingContentSchema, type Person, type WeddingContent } from "@/lib/wedding";

export const draftSchema = z.object({
  templateId: z.string(),
  content: weddingContentSchema,
  /** Bản đã xuất bản mà bản nháp này sửa tiếp từ đó */
  published: z.object({ weddingId: z.uuid(), revision: z.int().positive() }).nullable().default(null),
  /** Có thay đổi mà khách chưa thấy */
  changed: z.boolean().default(false),
});
export type Draft = z.infer<typeof draftSchema>;

export const newDraft = (): Draft => ({ templateId: "song-hy", content: withDemo(structuredClone(sampleWedding)), published: null, changed: false });

/** Mọi khoá xếp theo tên, để so nội dung mà không phụ thuộc thứ tự ghi. */
const stable = (value: unknown) => JSON.stringify(value, (_, v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
const withoutNames = (c: WeddingContent) => stable({ ...c, groom: { ...c.groom, displayName: "", fullName: "" }, bride: { ...c.bride, displayName: "", fullName: "" } });

/** Người dùng chưa điền gì ngoài tên. Tính cả bản nháp tạo từ hồi chưa có lịch trình và câu chuyện mẫu. */
export const isUntouched = ({ content, published }: Draft) => !published && [sampleWedding, withDemo(sampleWedding)].some((c) => withoutNames(c) === withoutNames(content));

/** Bản nháp không có gì để mất: khách đang thấy đúng bản đó, chưa sửa gì, hoặc chỉ là nội dung mẫu. */
export const isDisposable = (d: Draft) => !d.changed || (isUntouched(d) && isSampleName("groom", d.content.groom.displayName) && isSampleName("bride", d.content.bride.displayName));

/** Lựa chọn ở trang chủ, mang sang trình sửa. */
export type StartChoice = { groom?: string; bride?: string; templateId?: string; /** Bắt đầu thiệp mới thay vì đổi mẫu của bản đang mở; dành cho tài khoản có nhiều thiệp */ fresh?: boolean };

function startPerson(side: "groom" | "bride", current: Person, typed: string | undefined): Person {
  const name = typed?.trim();
  if (!name || name === sampleWedding[side].displayName || !isSampleName(side, current.displayName)) return current;
  return { ...current, displayName: name, fullName: isSampleName(side, current.fullName) ? name : current.fullName };
}

/** Chọn mẫu khi chưa điền gì thì có đủ nội dung mẫu; đã điền rồi thì chỉ đổi mẫu. Tên nhập thử ở trang chủ chỉ thay tên mẫu, không ghi đè tên người dùng đã sửa. */
export function applyStart(draft: Draft, start: StartChoice): Draft {
  const content = isUntouched(draft) ? withDemo(draft.content) : draft.content;
  return {
    ...draft,
    changed: true,
    templateId: start.templateId ?? draft.templateId,
    content: {
      ...content,
      groom: startPerson("groom", content.groom, start.groom),
      bride: startPerson("bride", content.bride, start.bride),
    },
  };
}

export const NEW_DRAFT = "moi:";
export const weddingKey = (id: string) => `thiep:${id}`;
/** Chỗ cất bản đang mở khi chuyển sang bản khác; null khi không có gì để mất. */
export const stashKeyOf = (d: Draft) => (isDisposable(d) ? null : d.published ? weddingKey(d.published.weddingId) : `${NEW_DRAFT}${crypto.randomUUID()}`);
