import { songHy, templates } from "./index";
import type { TemplateStyle } from "./styles";

export type CatalogItem = { id: string; name: string; style: TemplateStyle; /** Dùng được mà không cần gói Trọn vẹn */ free: boolean; /** Có trong kho mẫu và phần chọn mẫu */ visible: boolean };
export type TemplateSetting = { template_id: string; is_visible: boolean; is_free: boolean; position: number };

/** Mẫu của mọi bản nháp mới, nên luôn hiện và miễn phí: lúc nào cũng có ít nhất một mẫu để bắt đầu. */
export const DEFAULT_TEMPLATE = songHy.id;

/** Ghép mẫu trong code với lựa chọn của quản trị. Mẫu mới phát hành chưa có lựa chọn thì đứng cuối. */
export function mergeCatalog(settings: TemplateSetting[]): CatalogItem[] {
  return templates
    .map(({ id, name, style, free }, i) => {
      const s = settings.find((x) => x.template_id === id);
      const fixed = id === DEFAULT_TEMPLATE;
      return { position: s?.position ?? 1000 + i, item: { id, name, style, free: fixed || (s?.is_free ?? free), visible: fixed || (s?.is_visible ?? true) } };
    })
    .sort((a, b) => a.position - b.position)
    .map(({ item }) => item);
}
