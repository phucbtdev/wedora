import { z } from "zod";
import { DEFAULT_TEMPLATE } from "@/templates/catalog";
import { templates } from "@/templates";

const ids = templates.map((t) => t.id).sort().join();

/** Cả danh mục theo đúng thứ tự muốn hiện. Phải đủ mọi mẫu, để hai lần lưu không trộn vào nhau. */
export const catalogSchema = z
  .array(z.object({ id: z.string(), free: z.boolean(), visible: z.boolean() }))
  .refine((list) => list.map((t) => t.id).sort().join() === ids)
  .refine((list) => list.every((t) => t.id !== DEFAULT_TEMPLATE || (t.free && t.visible)));

export const toSettings = (list: z.infer<typeof catalogSchema>) => list.map((t, position) => ({ template_id: t.id, is_visible: t.visible, is_free: t.free, position }));

export function move<T>(list: readonly T[], from: number, step: -1 | 1): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(from + step, 0, item!);
  return next;
}
