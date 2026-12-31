import { z } from "zod";
import { demoPhotos, isDemoSchedule, isDemoStory, matchDemoPhotos, withDemo } from "@/lib/demo-wedding";
import { isSampleName, sampleWedding } from "@/lib/sample-wedding";
import { weddingContentSchema, type Person, type WeddingContent } from "@/lib/wedding";
import { templates } from "@/templates";

export const draftSchema = z.object({
  templateId: z.string(),
  content: weddingContentSchema,
  /** Bản đã xuất bản mà bản nháp này sửa tiếp từ đó */
  published: z.object({ weddingId: z.uuid(), revision: z.int().positive() }).nullable().default(null),
  /** Có thay đổi mà khách chưa thấy */
  changed: z.boolean().default(false),
  /** Đã thêm ảnh mẫu một lần, để người dùng xoá rồi thì không hiện lại */
  photosOffered: z.boolean().default(false),
});
export type Draft = z.infer<typeof draftSchema>;

const DEFAULT_TEMPLATE = "song-hy";
export const newDraft = (): Draft => ({ templateId: DEFAULT_TEMPLATE, content: withDemo(structuredClone(sampleWedding), DEFAULT_TEMPLATE), published: null, changed: false, photosOffered: true });

const hasSample = ({ groom, bride, story, events }: WeddingContent) => isSampleName("groom", groom.displayName) || isSampleName("bride", bride.displayName) || story.some(isDemoStory) || events.some(isDemoSchedule);

/** Đọc bản nháp đã lưu; null khi không đúng cấu trúc. Mẫu đã gỡ khỏi Wedora thì chuyển sang mẫu mặc định, vì ảnh mẫu của nó không còn và không xuất bản được. Bản lưu từ hồi chưa có ảnh mẫu mà còn nội dung mẫu thì được thêm ảnh. */
export function parseDraft(raw: unknown): Draft | null {
  const saved = draftSchema.safeParse(raw).data;
  if (!saved) return null;
  const draft = templates.some((t) => t.id === saved.templateId) ? saved : withTemplate(saved, DEFAULT_TEMPLATE);
  const { content, published, photosOffered, templateId } = draft;
  const add = !photosOffered && !published && content.photos.length === 0 && hasSample(content);
  return { ...draft, photosOffered: true, content: add ? { ...content, photos: demoPhotos(templateId) } : content };
}

/** Đổi mẫu. Nội dung của người dùng giữ nguyên, chỉ ảnh mẫu đổi cho hợp. */
export const withTemplate = (d: Draft, templateId: string): Draft => ({ ...d, changed: true, templateId, content: { ...d.content, photos: matchDemoPhotos(d.content.photos, templateId) } });

/** Mọi khoá xếp theo tên, để so nội dung mà không phụ thuộc thứ tự ghi. */
const stable = (value: unknown) => JSON.stringify(value, (_, v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
const withoutNames = (c: WeddingContent) => stable({ ...c, groom: { ...c.groom, displayName: "", fullName: "" }, bride: { ...c.bride, displayName: "", fullName: "" } });

/** Người dùng chưa điền gì ngoài tên. Tính cả bản nháp tạo từ hồi chưa có lịch trình và câu chuyện mẫu. */
export const isUntouched = ({ content, published, templateId }: Draft) => !published && [{ ...sampleWedding, photos: demoPhotos(templateId) }, withDemo(sampleWedding, templateId)].some((c) => withoutNames(c) === withoutNames(content));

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
  const next = withTemplate(draft, start.templateId ?? draft.templateId);
  const content = isUntouched(draft) ? withDemo(next.content, next.templateId) : next.content;
  return {
    ...next,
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
