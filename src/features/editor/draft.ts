import { z } from "zod";
import { sampleWedding } from "@/lib/sample-wedding";
import { weddingContentSchema, type Person } from "@/lib/wedding";

export const draftSchema = z.object({ templateId: z.string(), content: weddingContentSchema });
export type Draft = z.infer<typeof draftSchema>;

export const newDraft = (): Draft => ({ templateId: "song-hy", content: structuredClone(sampleWedding) });

/** Lựa chọn ở trang chủ, mang sang trình sửa. */
export type StartChoice = { groom?: string; bride?: string; templateId?: string };

function startPerson(current: Person, sample: Person, typed: string | undefined): Person {
  const name = typed?.trim();
  if (!name || name === sample.displayName || current.displayName !== sample.displayName) return current;
  return { ...current, displayName: name, fullName: current.fullName === sample.fullName ? name : current.fullName };
}

/** Tên nhập thử ở trang chủ chỉ thay tên mẫu, không ghi đè tên người dùng đã sửa. */
export function applyStart(draft: Draft, start: StartChoice): Draft {
  return {
    templateId: start.templateId ?? draft.templateId,
    content: {
      ...draft.content,
      groom: startPerson(draft.content.groom, sampleWedding.groom, start.groom),
      bride: startPerson(draft.content.bride, sampleWedding.bride, start.bride),
    },
  };
}
